const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

let history = [];

// AI Review Function
function reviewCode(code, language) {
  let issues = [];
  let score = 100;

  // Empty code check
  if (!code.trim()) {
    return {
      score: 0,
      issues: [
        {
          type: "Error",
          message: "No code provided.",
          severity: "High",
        },
      ],
      suggestions: [],
      complexity: "Not available",
    };
  }

  // Security checks
  if (code.includes("eval(")) {
    issues.push({
      type: "Security",
      message: "Avoid using eval() because it can execute unsafe code.",
      severity: "High",
    });

    score -= 20;
  }

  // Hardcoded secrets
  if (
    code.includes("password") ||
    code.includes("secret") ||
    code.includes("apiKey")
  ) {
    issues.push({
      type: "Security",
      message: "Sensitive values should not be hardcoded.",
      severity: "High",
    });

    score -= 20;
  }

  // Code quality
  if (code.includes("var ")) {
    issues.push({
      type: "Code Quality",
      message: "Use let or const instead of var.",
      severity: "Medium",
    });

    score -= 10;
  }

  // Equality check
  if (code.includes("==") && !code.includes("===")) {
    issues.push({
      type: "Best Practice",
      message: "Use strict equality === instead of ==.",
      severity: "Medium",
    });

    score -= 10;
  }

  // Long lines
  if (code.split("\n").some((line) => line.length > 100)) {
    issues.push({
      type: "Readability",
      message: "Some lines are too long for readability.",
      severity: "Low",
    });

    score -= 5;
  }

  // Error handling
  if (
    !code.includes("try") &&
    (code.includes("fetch(") || code.includes("axios"))
  ) {
    issues.push({
      type: "Error Handling",
      message: "API calls should use try-catch blocks.",
      severity: "Medium",
    });

    score -= 10;
  }

  // Complexity analysis
  let complexity = "O(1) or simple logic";

  if (code.includes("for") || code.includes("while")) {
    complexity = "Likely O(n) due to loop usage";
  }

  const loopCount = (code.match(/for/g) || []).length;

  if (loopCount >= 2) {
    complexity = "Likely O(n²) due to nested/multiple loops";
    score -= 10;
  }

  // Suggestions
  const suggestions = [
    "Improve variable naming for better readability.",
    "Add comments for complex logic.",
    "Use modular functions for cleaner code.",
    "Validate user input properly.",
    "Improve exception handling.",
  ];

  // No issue case
  if (issues.length === 0) {
    issues.push({
      type: "Success",
      message: "No major issues found. Code looks clean.",
      severity: "Low",
    });
  }

  return {
    score: Math.max(score, 0),
    issues,
    suggestions,
    complexity,
  };
}

// Review Endpoint
app.post("/review", (req, res) => {
  const { code, language } = req.body;

  const result = reviewCode(code, language);

  const record = {
    id: Date.now(),
    language,
    code,
    result,
    date: new Date().toLocaleString(),
  };

  history.unshift(record);

  res.json(result);
});

// History Endpoint
app.get("/history", (req, res) => {
  res.json(history);
});

// Start Server
app.listen(5001, () => {
  console.log("Backend running on http://localhost:5001");
});