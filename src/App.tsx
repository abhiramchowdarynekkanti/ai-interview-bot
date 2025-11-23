import React, { useState } from "react";
import StartPage from "./components/StartPage";
import FormPage from "./components/FormPage";
import AIInterviewPage from "./components/AIInterviewPage";
import SummaryPage from "./components/SummaryPage"; 
interface FormData {
  sector: string;
  experience: string;
  resumeText: string;
}

const App: React.FC = () => {
  const [page, setPage] = useState<"start" | "form" | "interview">("start");
  const [formData, setFormData] = useState<FormData | null>(null);
  const [interviewData, setInterviewData] = useState<{ answers: string[]; questions: string[] } | null>(null);
  const handleStartClick = () => setPage("form");

  const handleFormSubmit = (data: FormData) => {
    console.log("Form Data:", data);
    setFormData(data); // save form data
    setPage("interview"); // navigate to interview
  };

  return (
    <>
      {page === "start" && <StartPage onStart={handleStartClick} />}
      {page === "form" && <FormPage onSubmit={handleFormSubmit} />}
      {page === "interview" && formData && (
        <AIInterviewPage
  sector={formData.sector}
  resumeText={formData.resumeText}
  onFinish={(answers, questions) => {
    setInterviewData({ answers, questions });
    setPage("summary");
  }}
/>

      )}
      {page === "summary" && interviewData && <SummaryPage data={interviewData} />}

    </>
  );
};

export default App;
