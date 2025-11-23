# AI Interview Practice Agent

A React + TypeScript local AI-powered interview practice platform that simulates a live video-call experience with an AI agent. Users can answer AI-generated questions through speech, and the app automatically transcribes responses. Ideal for preparing for technical and HR interviews in a realistic setting.

---

## Features

* **Video-call style interface**: User video and AI agent side by side.
* **Voice recording with silence detection**: Automatically stops recording after 6 seconds of silence.
* **Text-to-Speech**: AI questions are read aloud using browser TTS.
* **Mute/Unmute and End Call controls**: Simple, round buttons for better UX.
* **AI-generated questions**: Dynamic questions based on your resume and chosen sector.
* **Local-only execution**: Runs entirely in the browser with low latency. No backend needed.
* **Groq API integration**: Fetch AI questions from the Groq API using `VITE_GROQ_API_KEY` stored in `.env`.

---

## Tech Stack

* **Frontend**: React + TypeScript
* **Bundler / Dev Server**: Vite
* **Audio/Video**: MediaRecorder API, Web Audio API
* **Speech**: Browser `speechSynthesis`
* **AI**: Groq API
* **Styling**: Inline React styles

---

## Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/ai-interview-agent.git
cd ai-interview-agent
```

2. Install dependencies using Vite + React + TypeScript template:

```bash
npm create vite@latest . -- --template react-ts
npm install
```

3. Create a `.env` file at the project root:

```env
VITE_GROQ_API_KEY=your_groq_api_key_here
```

4. Run the app locally:

```bash
npm run dev
```

5. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Usage

1. Allow camera and microphone access when prompted.
2. Click **Start / Skip** to begin the interview.
3. Speak your answers naturally; recording stops automatically after silence.
4. Use **🎤 Mute/Unmute** to toggle mic playback.
5. Use **⏹️ End Call** to finish the interview and navigate to the summary page.
6. AI questions appear in the center, and your video is displayed side by side with the AI agent.

---

## Project Structure

```
src/
├─ pages/
│  ├─ SummaryPage.tsx
│  ├─ StartPage.tsx
│  ├─ FormPage.tsx
├─ components/
│  ├─ AIInterviewPage.tsx     # Main interview component
├─ utils/
│  ├─ groqClient.ts           # API call to Groq (uses VITE_GROQ_API_KEY)
│  ├─ transcribeAudio.ts      # Converts audio blob to text
├─ App.tsx
├─ main.tsx
├─ .env                       # Stores VITE_GROQ_API_KEY
```


