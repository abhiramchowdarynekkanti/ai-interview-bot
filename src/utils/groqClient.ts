// src/utils/groqClient.ts
export async function getAIQuestion(
  sector: string,
  resumeText: string,
  prevQuestion: string | null
) {
  try {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      console.error("[ERROR] VITE_GROQ_API_KEY not set in environment");
      return "Could not generate question. API key missing.";
    }

    // Use the Chat Completions model
    const modelName = "llama-3.1-8b-instant"; 

    // Define the system instructions and the user message
    // This is the correct format for the modern Groq API (Chat Completions)
    const systemContent = `You are a professional AI interviewer for a ${sector} position. Your goal is to ask challenging and relevant questions based on the candidate's resume. Respond ONLY with the single, next interview question. Do not include greetings, explanations, or any other text. The candidate's resume is: "${resumeText}".`;
    
    const userContent = prevQuestion 
      ? `The candidate just answered your previous question: "${prevQuestion}". Ask the next, follow-up interview question.`
      : `Start the interview. Ask the first question.`;

    const messages = [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ];
    
    console.log("[DEBUG] Using model:", modelName);
    console.log("[DEBUG] Messages:\n", messages);

    // Use the correct API endpoint: /openai/v1/chat/completions
    const response = await fetch(
      `https://api.groq.com/openai/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelName,
          messages: messages, // Send the messages array
          max_tokens: 100,
          temperature: 0.7, 
        }),
      }
    );

    console.log("[DEBUG] HTTP status:", response.status);

    const data = await response.json();
    console.log("[DEBUG] Raw response:", data);

    // Extract text from the 'message.content' of the first choice
    if (!data?.choices || !data.choices[0]?.message?.content) {
      console.warn("[WARN] Invalid response from Groq API:", data);
      const errorDetail = data.error ? `Error: ${data.error.message}` : JSON.stringify(data);
      return `Could not generate question. Try again. ${errorDetail}`;
    }

    const question = data.choices[0].message.content.trim();
    console.log("[DEBUG] Generated Question:", question);

    return question;
  } catch (error) {
    console.error("[ERROR] Groq API error:", error);
    return "Could not generate question due to API error.";
  }
}