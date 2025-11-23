import React, { useEffect, useState } from "react";

interface SummaryPageProps {
  data: {
    questions: string[];
    answers: string[];
  };
}

interface ScoreStrings {
  technical: string;
  domain: string;
  communication: string;
  behavioral: string;
}

const SummaryPage: React.FC<SummaryPageProps> = ({ data }) => {
  const { questions, answers } = data;
  const [scores, setScores] = useState<ScoreStrings | null>(null);

  // ----------------- Function to get scores from LLM -----------------
  const fetchScores = async () => {
    try {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY;
      if (!apiKey) {
        console.warn("VITE_GROQ_API_KEY not set!");
        return;
      }

      const prompt = `
You are an AI evaluator.
For the following interview Q&A, summarize the candidate's performance for each category:
- Technical
- Communication
- Behavioral
At last give OverAll score for the total interview
Provide the output as plain text like this and a score ranging from 1-10 , atleast give 1 if not provided:

Technical: ...
Communication: ...
Behavioral: ...

Q&A:
${questions.map((q, i) => `Q: ${q}\nA: ${answers[i]}`).join("\n\n")}
      `;

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0,
          max_tokens: 300,
        }),
      });

      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content?.trim();
      if (rawText) {
        // Split by line and extract each category
        const lines = rawText.split("\n").map((l: string) => l.trim());
        const scoreObj: any = {};
        lines.forEach((line: string) => {
          const [key, ...rest] = line.split(":");
          if (key && rest) {
            scoreObj[key.toLowerCase().replace(/\s/g, "")] = rest.join(":").trim();
          }
        });
        setScores(scoreObj as ScoreStrings);
      }
    } catch (err) {
      console.error("Error fetching scores:", err);
    }
  };

  useEffect(() => {
    fetchScores();
  }, []);

  return (
    <div
      style={{
        padding: 40,
        textAlign: "center",
        color: "white",
        background: "#121212",
        minHeight: "100vh",
      }}
    >
      <h1>🎉 Thank You for Completing the Interview!</h1>
      <p>We appreciate your time and effort.</p>

      {scores && (
        <div style={{ margin: "20px auto", textAlign: "left", width: "50%" }}>
          <h2>Score Summary</h2>
          <p><b>Technical:</b> {scores.technical}</p>
          <p><b>Domain Knowledge:</b> {scores.domain}</p>
          <p><b>Communication:</b> {scores.communication}</p>
          <p><b>Behavioral:</b> {scores.behavioral}</p>
        </div>
      )}

      <table style={{ width: "80%", margin: "40px auto", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>#</th>
            <th style={thStyle}>Question</th>
            <th style={thStyle}>Your Answer</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((q, i) => (
            <tr key={i}>
              <td style={tdStyle}>{i + 1}</td>
              <td style={tdStyle}>{q}</td>
              <td style={tdStyle}>{answers[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const thStyle: React.CSSProperties = {
  border: "1px solid #ccc",
  padding: 8,
  color: "#fff",
  textAlign: "left",
};

const tdStyle: React.CSSProperties = {
  border: "1px solid #ccc",
  padding: 8,
  color: "#fff",
  textAlign: "left",
};

export default SummaryPage;
