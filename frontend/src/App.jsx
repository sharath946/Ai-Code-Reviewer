import React, { useState } from "react";
import axios from "axios";
import "./index.css";

function App() {
  const [code, setCode] = useState("");
  const [reviewData, setReviewData] = useState(null);
  const [loading, setLoading] = useState(false);

  const reviewCode = async () => {
    if (!code.trim()) {
      alert("Please enter code first");
      return;
    }

    setLoading(true);
    setReviewData(null);

    try {
      const res = await axios.post("http://localhost:5001/review", {
        code,
        language: "javascript",
      });

      setReviewData(res.data);
    } catch (error) {
      setReviewData({
        error: "Backend error. Please check if server is running on port 5001.",
      });
    }

    setLoading(false);
  };

  return (
    <div className="app">
      <div className="header">
        <h1>AI Code Review Assistant</h1>
        <p>
          Paste your code and get AI-powered feedback with improvement
          suggestions.
        </p>
      </div>

      <div className="stats-container">
        <div className="stat-card">
          <h3>AI Powered</h3>
          <p>Smart Analysis</p>
        </div>

        <div className="stat-card">
          <h3>Security</h3>
          <p>Vulnerability Detection</p>
        </div>

        <div className="stat-card">
          <h3>Performance</h3>
          <p>Complexity Insights</p>
        </div>

        <div className="stat-card">
          <h3>Best Practices</h3>
          <p>Code Quality Checks</p>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <h2>Code Input</h2>

          <textarea
            placeholder="Paste your code here..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <button onClick={reviewCode} disabled={loading}>
            {loading ? "Reviewing..." : "Review Code"}
          </button>
        </div>

        <div className="card">
          <h2>Review Output</h2>

          {!reviewData && (
            <div className="empty">
              Your AI code review will appear here.
            </div>
          )}

          {reviewData?.error && (
            <div className="error-box">
              <p>{reviewData.error}</p>
            </div>
          )}

          {reviewData && !reviewData.error && (
            <div className="review-box">
              <div className="score-section">
                <h3>Code Quality Score</h3>
                <div className="score-circle">
                  {reviewData.score}/100
                </div>
              </div>

              <div className="complexity-box">
                <h3>Complexity Analysis</h3>
                <p>{reviewData.complexity}</p>
              </div>

              <div className="issues-section">
                <h3>Detected Issues</h3>

                {reviewData.issues.map((issue, index) => (
                  <div key={index} className="issue-card">
                    <div
                      className={`severity ${issue.severity.toLowerCase()}`}
                    >
                      {issue.severity}
                    </div>

                    <div className="issue-content">
                      <h4>{issue.type}</h4>
                      <p>{issue.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="suggestions-section">
                <h3>Suggestions</h3>

                <ul>
                  {reviewData.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;