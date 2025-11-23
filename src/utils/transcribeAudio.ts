export async function transcribeAudio(blob: Blob): Promise<string> {
  try {
    const formData = new FormData();
    formData.append("file", blob, "audio.webm");
    formData.append("model", "whisper-large-v3-turbo");

    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Transcription error:", text);
      return "(Transcription failed)";
    }

    const data = await response.json();
    return data.text;
  } catch (err) {
    console.error("Transcription error:", err);
    return "(Transcription failed)";
  }
}
