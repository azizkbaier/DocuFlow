const User = require("../models/User");
const Document = require("../models/Document");

// List users (optional filter by role)
const listUsers = async (req, res) => {
  const { role } = req.query;
  const filter = role ? { role } : {};
  const users = await User.find(filter).select("-password");
  res.status(200).json({ users });
};

// Create user with role
const createUser = async (req, res) => {
  const { name, email, password, role = "client" } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ msg: "Name, email and password are required" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ msg: "Email already in use" });
  }

  const user = await User.create({ name, email, password, role });
  res.status(201).json({ msg: "User created", user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

// Update user (name/email/password/role)
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role } = req.body;

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ msg: "User not found" });
  }

  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email });
    if (emailExists) return res.status(400).json({ msg: "Email already in use" });
    user.email = email;
  }
  if (name) user.name = name;
  if (role) user.role = role;
  if (password && password.trim() !== "") user.password = password;

  await user.save();
  res.status(200).json({ msg: "User updated" });
};

// Delete user (and optionally cascade documents)
const deleteUser = async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ msg: "User not found" });

  await Document.deleteMany({ owner: id });
  await user.deleteOne();

  res.status(200).json({ msg: "User deleted" });
};

// Stats for dashboard: users by role, documents by type/status
const getAdminStats = async (req, res) => {
  const statusPipeline = [{ $addFields: { status: { $ifNull: ["$status", "success"] } } }];

  const [userCounts, docsByType, docsByStatus, successFailureByType, totalDocs] = await Promise.all([
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    Document.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
    Document.aggregate([...statusPipeline, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Document.aggregate([
      ...statusPipeline,
      { $group: { _id: { type: "$type", status: "$status" }, count: { $sum: 1 } } },
      { $sort: { "_id.type": 1 } },
    ]),
    Document.countDocuments(),
  ]);

  const byRole = userCounts.reduce((acc, cur) => {
    acc[cur._id] = cur.count;
    return acc;
  }, {});

  const byType = docsByType.reduce((acc, cur) => {
    acc[cur._id] = cur.count;
    return acc;
  }, {});

  const byStatus = docsByStatus.reduce((acc, cur) => {
    acc[cur._id] = cur.count;
    return acc;
  }, {});

  const successFailByType = successFailureByType.map((entry) => ({
    type: entry._id.type,
    status: entry._id.status,
    count: entry.count,
  }));

  res.status(200).json({
    users: {
      total: Object.values(byRole).reduce((a, b) => a + b, 0),
      byRole,
    },
    documents: {
      total: totalDocs,
      byType,
      byStatus,
      successFailByType,
    },
  });
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  getAdminStats,
};
