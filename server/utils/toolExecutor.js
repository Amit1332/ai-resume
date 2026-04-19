const {
  improveResume,
  generateCoverLetter,
  extractSkills,
  suggestJobs,
} = require("./agentTools");

const executeTool = async (toolName, context) => {
  switch (toolName) {
    case "improve_resume":
      return await improveResume(context);

    case "generate_cover_letter":
      return await generateCoverLetter(context);

    case "extract_skills":
      return await extractSkills(context);

    case "suggest_jobs":
      return await suggestJobs(context);

    default:
      return "No valid tool found";
  }
};

module.exports = executeTool;
