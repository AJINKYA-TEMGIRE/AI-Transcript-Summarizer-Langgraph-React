import React, { useState } from "react";
import axios from "axios";

function App() {
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [instructions, setInstructions] = useState("");
  const [summary, setSummary] = useState([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Handle file select
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setNotes(""); // clear manual notes when file is chosen
  };

  // Call backend to generate summary
  const handleSummarize = async () => {
  setLoading(true);
  try {
    let res;
    if (file) {
      // If file uploaded → send file to backend
      const formData = new FormData();
      formData.append("file", file);
      formData.append("instructions", instructions);

      res = await axios.post(
        "https://summarizer-backend-xoke.onrender.com/summarize",   // ✅ fixed here
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
    } else {
      // If no file uploaded → summarize typed notes
      res = await axios.post(
        "https://summarizer-backend-xoke.onrender.com/summarize",
        { notes, instructions }
      );
    }

    setSummary(res.data.summary);
    setMessage("");
  } catch (err) {
    console.error(err.response?.data || err.message);
    setMessage("Error: " + (err.response?.data?.error || err.message));
  }
  setLoading(false);
};


  // Call backend to send email
  const handleSendEmail = async () => {
    try {
      const res = await axios.post(
        "https://summarizer-backend-xoke.onrender.com/send-email",
        { recipient: email, summary }
      );
      if (res.data.success) {
        setMessage("✅ Email sent successfully!");
      } else {
        setMessage("❌ Error sending email: " + res.data.error);
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to send email.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "auto" }}>
      <h1>AI Notes Summarizer 📝</h1>

      {/* File Upload */}
      <input
        type="file"
        accept=".txt,.pdf,.docx"
        onChange={handleFileChange}
        style={{ marginBottom: "10px", display: "block" }}
      />

      {/* OR Manual Notes */}
      <textarea
        placeholder="Paste your meeting notes here..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={8}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <input
        type="text"
        placeholder="Enter instructions (e.g. Summarize in bullet points)"
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <button onClick={handleSummarize} disabled={loading}>
        {loading ? "Summarizing..." : "Generate Summary"}
      </button>

      {summary.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h3>Editable Summary</h3>
          <textarea
            value={summary.join("\n")}
            onChange={(e) => setSummary(e.target.value.split("\n"))}
            rows={8}
            style={{ width: "100%", marginBottom: "10px" }}
          />

          <input
            type="email"
            placeholder="Enter recipient email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", marginBottom: "10px" }}
          />

          <button onClick={handleSendEmail}>Send Email</button>
        </div>
      )}

      {message && <p>{message}</p>}
    </div>
  );
}

export default App;
