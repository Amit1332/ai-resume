const jwt = require("jsonwebtoken");
const isAuthenticated = (req, res, next) => {
  const token = req.headers.authorization;
  console.log("TOKEN:", token); // 👈 DEBUGGING

  if (!token) return res.status(401).json({ error: "No token" });

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.userId = decoded.userId;

  next();
};

module.exports = isAuthenticated;
