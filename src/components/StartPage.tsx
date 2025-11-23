import React from "react";
import { motion } from "framer-motion";

interface StartPageProps {
  onStart: () => void;
}

const StartPage: React.FC<StartPageProps> = ({ onStart }) => {
  return (
    <div style={styles.container}>
      <motion.h1
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        style={styles.title}
      >
        🚀 Interview Timee
      </motion.h1>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        style={styles.button}
        onClick={onStart}
      >
        Let's Go!
      </motion.button>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    width: "100%",
    padding: "2rem",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "white",
    textAlign: "center",
  },
  title: {
    fontSize: "clamp(2rem, 8vw, 4rem)",
    marginBottom: "2rem",
    textShadow: "2px 2px 10px rgba(0,0,0,0.3)",
  },
  button: {
    padding: "1rem 2rem",
    fontSize: "clamp(1rem, 2vw, 1.5rem)",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    backgroundColor: "#ff6b6b",
    color: "white",
    boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
    width: "min(200px, 80%)",
  },
};

export default StartPage;
