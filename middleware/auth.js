const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ msg: "Authentication invalid" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ensure role is available on the request; fallback to DB lookup for older tokens
    let role = decoded.role;
    if (!role) {
      const dbUser = await User.findById(decoded.id).select("role name");
      role = dbUser?.role;
    }

    req.user = { id: decoded.id, name: decoded.name, role };
    next();
  } catch (error) {
    return res.status(401).json({ msg: "Authentication failed" });
  }
};

module.exports = authMiddleware;
