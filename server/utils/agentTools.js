const groq = require("../config/groq");

// 1️⃣ Improve Resume
const improveResume = async (text) => {
  const res = await groq.chat.completions.create({
    messages: [
      { role: "system", content: "Improve this resume professionally." },
      { role: "user", content: text },
    ],
    model: "llama-3.3-70b-versatile",
  });

  return res.choices[0].message.content;
};

// 2️⃣ Cover Letter
const generateCoverLetter = async (text) => {
  const res = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "Write a professional cover letter based on resume.",
      },
      { role: "user", content: text },
    ],
    model: "llama-3.3-70b-versatile",
  });

  return res.choices[0].message.content;
};

// 3️⃣ Extract Skills
const extractSkills = async (text) => {
  const res = await groq.chat.completions.create({
    messages: [
      { role: "system", content: "Extract key skills from resume." },
      { role: "user", content: text },
    ],
    model: "llama-3.3-70b-versatile",
  });

  return res.choices[0].message.content;
};

// 4️⃣ Job Suggestions
const suggestJobs = async (text) => {
  const res = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "Suggest suitable job roles based on resume.",
      },
      { role: "user", content: text },
    ],
    model: "llama-3.3-70b-versatile",
  });

  return res.choices[0].message.content;
};

module.exports = {
  improveResume,
  generateCoverLetter,
  extractSkills,
  suggestJobs,
};
