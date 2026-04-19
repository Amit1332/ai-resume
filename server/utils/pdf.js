const fs = require("fs");
const pdf = require("pdf-parse");

const extractTextFromPDF = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);

  console.log("PDF TYPE:", typeof pdf); // 👈 debug

  const data = await pdf(dataBuffer);
  return data.text;
};

module.exports = { extractTextFromPDF };
