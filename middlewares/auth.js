const jwt = require("jsonwebtoken");

exports.auth = (req, res, next) => {
  const token = req.header("x-api-key");
  
  if (!token) {
    return res.status(401).json({ error: "Authorization failed. Token is required." });
  }

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.tokenData = decodedToken; 
    req.userId = decodedToken.user_id; 
    next();
  } catch (err) {
    res.status(401).json({ error: err.message || "Token verification failed." });
  }
};
