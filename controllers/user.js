const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ------------------------------ LOGIN ----------------------------------

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      msg: "Please enter email and password",
    });
  }

  const foundUser = await User.findOne({ email });
  if (!foundUser) {
    return res.status(400).json({ msg: "Bad credentials" });
  }

  const isMatch = await foundUser.comparePassword(password);
  if (!isMatch) {
    return res.status(400).json({ msg: "Bad password" });
  }

  const token = jwt.sign(
    { id: foundUser._id, name: foundUser.name, role: foundUser.role },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );

  // ✅ RETOURNER L'ID USER EXPLICITEMENT
  return res.status(200).json({
  msg: "User logged in",
  token,
  user: {
    id: foundUser._id,
    name: foundUser.name,
    email: foundUser.email,
    role: foundUser.role,
  },
});

};


// ------------------------------ DASHBOARD ----------------------------------

const dashboard = async (req, res) => {
  const luckyNumber = Math.floor(Math.random() * 100);

  res.status(200).json({
    msg: `Hello, ${req.user.name}`,
    secret: `Your lucky number is ${luckyNumber}`,
  });
};

// ------------------------------ GET ALL USERS ----------------------------------

const getAllUsers = async (req, res) => {
  const users = await User.find({});
  return res.status(200).json({ users });
};

// ------------------------------ REGISTER ----------------------------------

const register = async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ msg: "Please provide all fields" });
  }

  const foundUser = await User.findOne({ email });
  if (foundUser) {
    return res.status(400).json({ msg: "Email already in use" });
  }

  const newUser = new User({
    name: username,
    email,
    password,
    role: "client",
  });

  await newUser.save();

  res.status(201).json({ msg: "User registered successfully", newUser });
};

// ------------------------------ GET PROFILE ----------------------------------

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Server error" });
  }
};

// ------------------------------ UPDATE PROFILE (FIXED) ----------------------------------

const updateUserProfile = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    // Check if email already exists
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ msg: "Email already in use" });
      }
      user.email = email;
    }

    if (name) user.name = name;

    // Only update password if provided
    if (password && password.trim() !== "") {
      user.password = password;
    }

    await user.save();

    res.status(200).json({ msg: "Profile updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      msg: "Server error",
      error: error.message
    });
  }
};

module.exports = {
  login,
  register,
  dashboard,
  getAllUsers,
  getUserProfile,
  updateUserProfile,
};
