const { pipeline } = require("@xenova/transformers");
const sequelize = require("../config/db");

let extractor;

// Load model once
const loadModel = async () => {
  if (!extractor) {
    console.log("Loading embedding model...");
    extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    console.log("Model loaded ✅");
  }
};

// Convert text → embedding
const embed = async (text) => {
  const output = await extractor(text, {
    pooling: "mean",
    normalize: true,
  });
  return Array.from(output.data);
};

// ✅ Create vector store per user
const createVectorStore = async (userId, texts) => {
  try {
    await loadModel();

    for (const text of texts) {
      const embedding = await embed(text);

      await sequelize.query(
        `
      INSERT INTO embeddings (user_id, content, embedding)
      VALUES (:userId, :content, :embedding)
      `,
        {
          replacements: {
            userId,
            content: text,
            embedding: `[${embedding.join(",")}]`,
          },
        },
      );
    }

    console.log(`VECTOR STORE CREATED for user ${userId} ✅`);
  } catch (err) {
    console.error("VECTOR STORE ERROR:", err);
  }
};

const searchSimilar = async (userId, query) => {
  try {
    await loadModel();

    const queryEmbedding = await embed(query);

    console.log("🔍 Searching for user:", userId);

    const [result] = await sequelize.query(
      `
      SELECT content,
             embedding <-> :queryEmbedding AS distance
      FROM embeddings
      WHERE user_id = :userId
      ORDER BY embedding <-> :queryEmbedding
      LIMIT 3
      `,
      {
        replacements: {
          userId,
          queryEmbedding: `[${queryEmbedding.join(",")}]`,
        },
      },
    );

    if (!result.length) {
      console.log("⚠️ No results from pgvector");
      return [];
    }

    console.log("✅ Found results:", result.length);

    return result.map((r) => ({
      pageContent: r.content,
    }));
  } catch (err) {
    console.error("❌ pgvector search error:", err);
    return [];
  }
};

module.exports = {
  createVectorStore,
  searchSimilar,
};
