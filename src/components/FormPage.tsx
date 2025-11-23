import React from "react";
import { useForm } from "react-hook-form";

interface FormData {
  sector: string;
  experience: string;
  resume: FileList;
}

const FormPage: React.FC<{ onSubmit: (data: FormData) => void }> = ({ onSubmit }) => {
  const { register, handleSubmit } = useForm<FormData>();
  const sectors = [
    "Sales",
    "Marketing",
    "Machine Learning Engineer",
    "Software Engineer",
    "Product Manager",
    "Data Analyst",
    "HR",
    "DevOps Engineer",
    "UI/UX Designer",
    "Business Analyst",
  ];

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Interview Details</h1>
        <form style={styles.form} onSubmit={handleSubmit(onSubmit)}>
          <label style={styles.label}>
            Select Sector:
            <select {...register("sector")} required style={styles.select}>
              <option value="">--Select--</option>
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            Experience:
            <select {...register("experience")} required style={styles.select}>
              <option value="">--Select--</option>
              <option value="Fresher">Fresher</option>
              <option value="Experienced">Experienced</option>
            </select>
          </label>

          <label style={styles.label}>
            Upload Resume:
            <input type="file" {...register("resume")} required style={styles.fileInput} />
          </label>

          <button type="submit" style={styles.button}>
            Start Interview
          </button>
        </form>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    padding: "2rem",
  },
  card: {
    backgroundColor: "#1f1f1f",
    padding: "3rem",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
    width: "100%",
    maxWidth: "450px",
    textAlign: "center",
  },
  title: {
    fontSize: "2rem",
    marginBottom: "2rem",
    color: "#fff",
    fontWeight: 600,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  label: {
    display: "flex",
    flexDirection: "column",
    color: "#ddd",
    fontSize: "1rem",
    textAlign: "left",
  },
  select: {
    marginTop: "0.5rem",
    padding: "0.8rem",
    borderRadius: "8px",
    border: "1px solid #555",
    backgroundColor: "#2a2a2a",
    color: "#fff",
    fontSize: "1rem",
    transition: "border 0.3s",
  },
  fileInput: {
    marginTop: "0.5rem",
    padding: "0.6rem",
    borderRadius: "8px",
    border: "1px solid #555",
    backgroundColor: "#2a2a2a",
    color: "#fff",
    fontSize: "1rem",
  },
  button: {
    marginTop: "1rem",
    padding: "1rem",
    fontSize: "1.2rem",
    borderRadius: "12px",
    border: "none",
    cursor: "pointer",
    background: "linear-gradient(90deg, #ff6b6b, #ff4757)",
    color: "#fff",
    fontWeight: 600,
    boxShadow: "0 5px 15px rgba(0,0,0,0.3)",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  buttonHover: {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
  },
};

export default FormPage;
