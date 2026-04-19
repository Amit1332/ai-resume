const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.grok_api_key,
});

module.exports = groq;
