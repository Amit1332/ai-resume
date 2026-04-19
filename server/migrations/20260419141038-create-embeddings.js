"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // 🔥 enable pgvector
    await queryInterface.sequelize.query(
      `CREATE EXTENSION IF NOT EXISTS vector;`,
    );

    // 🔥 create table
    await queryInterface.sequelize.query(`
      CREATE TABLE embeddings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        content TEXT,
        embedding VECTOR(384),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 🔥 create index
    await queryInterface.sequelize.query(`
      CREATE INDEX embeddings_idx
      ON embeddings
      USING ivfflat (embedding vector_cosine_ops);
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS embeddings;`);
  },
};
