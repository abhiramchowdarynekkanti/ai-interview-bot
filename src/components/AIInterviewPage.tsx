import React, { useCallback, useEffect, useRef, useState } from "react";
import { getAIQuestion } from "../utils/groqClient";
import { transcribeAudio } from "../utils/transcribeAudio";
/*
interface AIInterviewPageProps {
sector: string;
resumeText: string;
onFinish: () => void;
}
*/
interface AIInterviewPageProps {
  sector: string;
  resumeText: string;
  onFinish: (
    answers: string[],
    questions: string[]
  ) => void;
}

const SILENCE_DURATION_MS = 6000; // 6s silence triggers next question
const SILENCE_POLL_INTERVAL_MS = 300;
const START_RECORDING_DELAY_MS = 150;

const questionTypes = [
    "introduction",
  "Domain Knowledge 1",
  
];

const AIInterviewPage: React.FC<AIInterviewPageProps> = ({ sector, resumeText , onFinish }) => {
const [question, setQuestion] = useState<string>("");
const [loading, setLoading] = useState<boolean>(false);
const [recording, setRecording] = useState<boolean>(false);
const [answers, setAnswers] = useState<string[]>([]);
const [questionsAsked, setQuestionsAsked] = useState<string[]>([]);
const [micOn, setMicOn] = useState(true);
const [statusMessage, setStatusMessage] = useState<string>("Initializing...");
const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);

const userStreamRef = useRef<MediaStream | null>(null);
const userVideoRef = useRef<HTMLVideoElement | null>(null);
const mediaRecorderRef = useRef<MediaRecorder | null>(null);
const audioChunksRef = useRef<BlobPart[]>([]);

const audioContextRef = useRef<AudioContext | null>(null);
const analyserRef = useRef<AnalyserNode | null>(null);
const vadIntervalRef = useRef<number | null>(null);

const silenceTimeoutRef = useRef<number | null>(null);
const nextTriggeredRef = useRef<boolean>(false);

const safeResume = (resumeText || "No resume provided.").trim();
const log = (...args: any[]) => console.debug("[AIInterviewPage]", ...args);
// Safe useEffect to trigger onFinish when interview ends
useEffect(() => {
  if (currentQuestionIndex >= questionTypes.length && answers.length > 0) {
    onFinish(answers, questionsAsked);
  }
}, [currentQuestionIndex, answers, questionsAsked, onFinish]);

// -------------------- Groq interaction --------------------
const askQuestion = useCallback(
async (prevAnswerText: string | null = null) => {
stopAutomaticRecording();

  if (currentQuestionIndex >= questionTypes.length) {
    // End of interview
    setStatusMessage("");
    setQuestion(""); // hide previous question
    return;
  }

  setLoading(true);
  const questionType = questionTypes[currentQuestionIndex];

  try {
    const prev =
      prevAnswerText ?? (question && !question.includes("Could not generate") ? question : null);

    const nextQ = await getAIQuestion(sector, safeResume, prev, questionType);
const finalQuestion = nextQ || `Hello! Let's start the ${questionType} question.`;

setQuestion(finalQuestion);
setQuestionsAsked(prev => [...prev, finalQuestion]);
setStatusMessage(`AI speaking — ${questionType} question...`);


    speakAI(finalQuestion);
  } catch (err) {
    console.error("[ERROR] askQuestion:", err);
    setQuestion("Could not generate question. Try again.");
    setStatusMessage("Error generating question.");
  } finally {
    setLoading(false);
  }
},
[sector, safeResume, question, currentQuestionIndex]


);

// -------------------- Text-to-Speech --------------------
const speakAI = (text: string) => {
try {
if (speechSynthesis.speaking) speechSynthesis.cancel();
} catch (e) {}

const utter = new SpeechSynthesisUtterance(text);
utter.onstart = () => stopAutomaticRecording();
utter.onend = () => {
  setTimeout(() => {
    if (userStreamRef.current) startAutomaticRecording();
    else setStatusMessage("AI finished speaking. Ready to start recording.");
  }, START_RECORDING_DELAY_MS);
};

speechSynthesis.speak(utter);


};

const startAutomaticRecording = useCallback(() => {
if (!userStreamRef.current || recording) return;


nextTriggeredRef.current = false;
if (silenceTimeoutRef.current) {
  clearTimeout(silenceTimeoutRef.current);
  silenceTimeoutRef.current = null;
}

if (!audioContextRef.current) {
  audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
}

const source = audioContextRef.current.createMediaStreamSource(userStreamRef.current);
const analyser = audioContextRef.current.createAnalyser();
analyser.fftSize = 2048;
source.connect(analyser);
analyserRef.current = analyser;

audioChunksRef.current = [];
try {
  const mr = new MediaRecorder(userStreamRef.current);
  mediaRecorderRef.current = mr;

  mr.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
  };
/*
  mr.onstop = async () => {
  const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
  const transcript = await transcribeAudio(blob);

  setAnswers((prev) => [...prev, transcript]);

  // NEXT QUESTION
  setCurrentQuestionIndex((prev) => {
    const nextIndex = prev + 1;

    // 🔥 STOP INTERVIEW AFTER LAST QUESTION
    if (nextIndex >= questionTypes.length) {
      //onFinish(); 
       //onFinish(answers, questionsAsked);    // <-- navigate to summary page
      return nextIndex;
    }
    // -------------------- Lifecycle: call onFinish when interview ends --------------------
useEffect(() => {
  if (currentQuestionIndex >= questionTypes.length) {
    onFinish(answers, questionsAsked); // runs safely after render
  }
}, [currentQuestionIndex, answers, questionsAsked, onFinish]);

    // Continue next question
    setTimeout(() => askQuestion(transcript), 200);
    return nextIndex;
  });
};

*/
mr.onstop = async () => {
  const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
  const transcript = await transcribeAudio(blob);

  setAnswers((prev) => [...prev, transcript]);

  setCurrentQuestionIndex((prev) => {
    const nextIndex = prev + 1;
    if (nextIndex < questionTypes.length) {
      setTimeout(() => askQuestion(transcript), 200);
    }
    return nextIndex; // just update index, don't call onFinish here
  });
};


  mr.onerror = (e) => console.error("MediaRecorder error:", e);

  mr.start();
  setRecording(true);
  setStatusMessage("Recording — speak now. Silence for 6s will submit answer.");
  log("MediaRecorder started");
} catch (err) {
  console.error("Failed to start MediaRecorder:", err);
  setStatusMessage("Recording failed.");
  return;
}

const check = () => {
  if (!analyserRef.current) return;
  const bufferLength = analyserRef.current.fftSize;
  const dataArray = new Uint8Array(bufferLength);
  analyserRef.current.getByteTimeDomainData(dataArray);

  let sumSquares = 0;
  for (let i = 0; i < bufferLength; i++) {
    const v = (dataArray[i] - 128) / 128;
    sumSquares += v * v;
  }
  const rms = Math.sqrt(sumSquares / bufferLength);

  const isSpeaking = rms > 0.03;
  if (isSpeaking) {
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    silenceTimeoutRef.current = window.setTimeout(() => {
      if (!nextTriggeredRef.current) {
        nextTriggeredRef.current = true;
        setStatusMessage("6s silence detected — submitting your answer...");
        if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
        setRecording(false);
      }
    }, SILENCE_DURATION_MS);
    setStatusMessage("Listening — recording...");
  } else if (!silenceTimeoutRef.current) {
    silenceTimeoutRef.current = window.setTimeout(() => {
      if (!nextTriggeredRef.current) {
        nextTriggeredRef.current = true;
        setStatusMessage("No speech detected — skipping question...");
        if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
        setRecording(false);
      }
    }, SILENCE_DURATION_MS);
  }
};

if (vadIntervalRef.current) clearInterval(vadIntervalRef.current);
vadIntervalRef.current = window.setInterval(check, SILENCE_POLL_INTERVAL_MS) as unknown as number;
check();


}, [recording, askQuestion]);

const stopAutomaticRecording = useCallback(() => {
try {
if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
} catch (e) {}


setRecording(false);

if (vadIntervalRef.current) {
  clearInterval(vadIntervalRef.current);
  vadIntervalRef.current = null;
}
if (silenceTimeoutRef.current) {
  clearTimeout(silenceTimeoutRef.current);
  silenceTimeoutRef.current = null;
}
analyserRef.current = null;
nextTriggeredRef.current = false;
setStatusMessage("Recording stopped.");


}, []);

// -------------------- UI Helpers --------------------
const toggleMic = () => {
if (userVideoRef.current) {
userVideoRef.current.muted = !userVideoRef.current.muted;
setMicOn(!userVideoRef.current.muted);
setStatusMessage(userVideoRef.current.muted ? "Mic playback muted" : "Mic playback unmuted");
}
};

const getButtonText = () => {
if (loading) return "Waiting for AI...";
if (speechSynthesis.speaking) return "AI speaking...";
if (recording) return "Recording... (Auto stop on silence)";
return "Start / Skip";
};

const handleMainButton = () => {
if (loading || speechSynthesis.speaking) return;
if (recording) {
stopAutomaticRecording();
setTimeout(() => askQuestion(), 200);
return;
}
if (!question || question.includes("Could not generate")) askQuestion();
else startAutomaticRecording();
};
const endCall = () => {
  stopAutomaticRecording();

  // Stop AI speaking
  if (speechSynthesis.speaking) speechSynthesis.cancel();

  // Immediately navigate to summary
  onFinish(answers, questionsAsked);
};


// -------------------- Lifecycle: getUserMedia + cleanup --------------------
useEffect(() => {
setStatusMessage("Initializing — requesting camera & mic...");

const startStream = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    userStreamRef.current = stream;
    if (userVideoRef.current) userVideoRef.current.srcObject = stream;
    setStatusMessage("Ready. Press Start to begin interview.");
    log("User media started");
  } catch (err) {
    console.error("getUserMedia error:", err);
    setStatusMessage("Camera / mic permission required.");
  }
};

startStream();

return () => {
  stopAutomaticRecording();
  if (userStreamRef.current) userStreamRef.current.getTracks().forEach((t) => t.stop());
  if (audioContextRef.current) audioContextRef.current.close();
};


}, []);

useEffect(() => {
const t = window.setTimeout(() => askQuestion(), 600);
return () => clearTimeout(t);
}, []);

// -------------------- Render --------------------
return ( <div style={styles.container}> <div style={styles.videoBox}> <video ref={userVideoRef} autoPlay muted={!micOn} playsInline style={styles.video} /> <p style={styles.label}>You</p> <button onClick={toggleMic} style={styles.micButton}>
{micOn ? "Mute Mic Playback" : "Unmute Mic Playback"} </button> </div>

  <div style={styles.questionBox}>
    <img src="/agent.jpg" alt="AI Agent" style={styles.agentImage} />

    {currentQuestionIndex >= questionTypes.length ? (
      <div style={styles.endMessage}>Thank you for completing the interview! 🎉</div>
    ) : (
      <>
        <p style={styles.questionText}>{loading ? "AI is thinking..." : question}</p>
        <div style={{ color: "#ccc", fontSize: 13 }}>{statusMessage}</div>
      </>
    )}

    {currentQuestionIndex < questionTypes.length && (
  <>
    <button
      onClick={handleMainButton}
      disabled={loading || speechSynthesis.speaking}
      style={styles.button}
    >
      {getButtonText()}
    </button>

    <button
      onClick={endCall}
      style={{ 
        ...styles.button, 
        backgroundColor: "#ff3b30", 
        marginTop: 10 
      }}
    >
      End Call
    </button>
  </>
)}


  </div>
</div>


);
};
const styles: { [k: string]: React.CSSProperties } = {
  container: { 
    display: "flex", 
    gap: 40, 
    padding: 30, 
    background: "#1e1e1e", // Darker background
    minHeight: "100vh",
    color: "#fff",
    flexWrap: 'wrap', // Allow wrapping on small screens
    justifyContent: 'center',
  },
  videoBox: { 
    display: "flex", 
    flexDirection: "column", 
    alignItems: "center", 
    gap: 15,
    position: 'sticky', // Makes video box sticky for better UX
    top: 30,
    height: 'fit-content',
  },
  video: { 
    width: 360, 
    maxWidth: "100%", 
    aspectRatio: '16/9',
    borderRadius: 16, 
    background: "black",
    transition: 'border 0.3s, box-shadow 0.3s', // Smooth transition for recording feedback
    boxShadow: "0 8px 15px rgba(0,0,0,0.5)",
  },
  videoControls: {
    display: 'flex',
    alignItems: 'center',
    gap: 15,
  },
  label: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: 600 
  },
  micButton: { 
    padding: "8px 16px", 
    borderRadius: 20, // Pill shape
    border: "none", 
    background: "#ff6b6b", 
    color: "white", 
    cursor: "pointer",
    fontSize: 14,
  },
  questionBox: { 
    display: "flex", 
    flexDirection: "column", 
    alignItems: "center", 
    flex: 1, 
    maxWidth: 680, 
    minWidth: 300,
  },
  agentImage: { 
    width: 150, 
    borderRadius: 8, 
    marginBottom: 20,
    boxShadow: "0 4px 10px rgba(0,0,0,0.4)",
  },
  questionContent: {
    width: '100%',
    padding: 20,
    background: '#252525', // Slightly lighter than background
    borderRadius: 12,
    marginBottom: 20,
    textAlign: 'center',
  },
  questionIndex: {
    color: '#43cea2', // Highlight color
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  questionText: { 
    color: "#fff", 
    fontSize: 20, 
    margin: 0, 
    minHeight: 60,
    fontWeight: 300,
  },
  statusBox: {
    marginTop: 15,
    padding: '8px 15px',
    borderRadius: 8,
    fontSize: 13,
    color: '#fff',
    fontWeight: 500,
    transition: 'background-color 0.3s ease',
  },
  button: { 
    marginTop: 15, 
    padding: "12px 24px", 
    borderRadius: 25, // Pill shape
    border: "none", 
    background: "#3D9970", 
    color: "white", 
    cursor: "pointer",
    fontSize: 16,
    fontWeight: 600,
    boxShadow: "0 4px 10px rgba(61, 153, 112, 0.4)",
  },
  audioList: { 
    marginTop: 30, 
    width: "100%",
    padding: 15,
    background: '#252525',
    borderRadius: 12,
  },
  answerHeader: {
    color: '#fff',
    fontSize: 18,
    borderBottom: '1px solid #444',
    paddingBottom: 10,
    marginBottom: 10,
  },
  answerItem: {
    marginTop: 8, 
    color: "#ccc", 
    fontSize: 14,
    lineHeight: 1.5,
  },
  endMessage: { 
    color: "#43cea2", 
    fontSize: 32, 
    fontWeight: 700, 
    textAlign: "center", 
    padding: 50,
  },

};

export default AIInterviewPage;