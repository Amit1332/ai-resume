const tools = require("./tools");
const executeTool = require("./toolExecutor");
const groq = require("../config/groq");

const runAutonomousAgent = async (query, context) => {
  let steps = [];

  for (let i = 0; i < 3; i++) {
    // max 3 steps
    const toolList = tools.map((t) => `${t.name}: ${t.description}`).join("\n");

    const decision = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `
You are an AI agent.

Available tools:
${toolList}

Decide next action:
Return ONLY tool name OR "final".
`,
        },
        {
          role: "user",
          content: `User query: ${query}`,
        },
      ],
      model: "llama-3.3-70b-versatile",
    });

    const action = decision.choices[0].message.content.trim();

    // 🔚 If done
    if (action === "final") break;

    // ⚙️ Execute tool
    const result = await executeTool(action, context);

    steps.push({
      action,
      result,
    });

    // update context (important)
    context += "\n" + result;
  }

  // 🧠 Final response
  const final = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "Generate final helpful answer using all steps.",
      },
      {
        role: "user",
        content: `
User Query: ${query}

Steps:
${JSON.stringify(steps, null, 2)}

Context:
${context}
`,
      },
    ],
    model: "llama-3.3-70b-versatile",
  });

  return final.choices[0].message.content;
};

module.exports = runAutonomousAgent;
