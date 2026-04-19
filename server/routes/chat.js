const Router = require("express").Router();
const { extractTextFromPDF } = require("../utils/pdf");
const multer = require("multer");
const { chunkText } = require("../utils/chunks");
const { createVectorStore, searchSimilar } = require("../utils/vectorStore");
const isAuthenticated = require("../middleware/auth");
const groq = require("../config/groq");
const { fn, col } = require("sequelize");
const db = require("../models");
const Chat = db.Chat;

const upload = multer({ dest: "uploads/" });

Router.post("/new-chat", isAuthenticated, async (req, res) => {
  try {
    const chatId = Date.now().toString();

    res.json({ chatId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

Router.post("/ask", isAuthenticated, async (req, res) => {
  try {
    const { query, chatId } = req.body;

    const userId = req.userId;

    // 1️⃣ Save user message
    await Chat.create({
      userId,
      chatId,
      role: "user",
      content: query,
    });

    // 2️⃣ Get memory (last 10)
    const historyDocs = await Chat.findAll({
      where: { userId, chatId },
      order: [["createdAt", "DESC"]],
      limit: 10,
    });

    const history = historyDocs.reverse().map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    let context = "";
    try {
      const docs = await searchSimilar(userId, query);
      context = docs.map((d) => d.pageContent).join("\n");
    } catch (err) {
      console.log("No vector store, skipping RAG");
    }

    // 4️⃣ 🧠 TRY AGENT (multi-step)
    let agentAnswer = null;

    try {
      agentAnswer = await runAgent(query, context);
    } catch (err) {
      console.log("Agent failed, fallback to normal LLM");
    }

    // 🟢 If agent worked → return directly
    if (agentAnswer) {
      await Chat.create({
        userId,
        chatId,
        role: "assistant",
        content: agentAnswer,
      });

      return res.json({ answer: agentAnswer });
    }

    // 5️⃣ 🔁 FALLBACK → Streaming LLM
    const messages = [
      {
        role: "system",
        content:
          context.length > 0
            ? "You are a helpful resume assistant. Answer based on resume context."
            : "You are a helpful AI assistant. Answer normally.",
      },
      ...history,
      {
        role: "user",
        content: `Context:\n${context}\n\nQuestion: ${query}`,
      },
    ];

    const stream = await groq.chat.completions.create({
      messages,
      model: "llama-3.3-70b-versatile",
      stream: true,
    });

    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Transfer-Encoding", "chunked");

    let finalAnswer = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      finalAnswer += content;
      res.write(content);
    }

    // 6️⃣ Save AI response
    await Chat.create({
      userId,
      chatId,
      role: "assistant",
      content: finalAnswer,
    });

    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

Router.post(
  "/upload",
  isAuthenticated,
  upload.single("file"),
  async (req, res) => {
    try {
      const userId = req.userId;
      if (!req.file) {
        return res.status(400).json({ error: "No file received" });
      }

      const text = await extractTextFromPDF(req.file.path);

      const chunks = chunkText(text);
      await createVectorStore(userId, chunks);

      res.json({ message: "Resume uploaded successfully" });
    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      res.status(500).json({ error: err.message });
    }
  },
);

Router.get("/chat-list", isAuthenticated, async (req, res) => {
  try {
    const chats = await Chat.findAll({
      where: { userId: req.userId },
      attributes: ["chatId", [fn("MAX", col("createdAt")), "lastMessageTime"]],
      group: ["chatId"],
      order: [[fn("MAX", col("createdAt")), "DESC"]],
    });

    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

Router.get("/chats/:chatId", isAuthenticated, async (req, res) => {
  try {
    const chats = await Chat.findAll({
      where: {
        userId: req.userId,
        chatId: req.params.chatId,
      },
      order: [["createdAt", "ASC"]],
    });

    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = Router;
