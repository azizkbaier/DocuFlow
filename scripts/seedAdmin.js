require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ Connecté à MongoDB");

    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log("✓ Un administrateur existe déjà:", existingAdmin.email);
      return;
    }

    const admin = await User.create({
      name: "Admin",
      email: "admin@docuflow.com",
      password: "Admin@123456",
      role: "admin",
    });

    console.log("✓ Administrateur créé avec succès!");
    console.log("  Email:", admin.email);
    console.log("  Mot de passe: Admin@123456");
    console.log("\n⚠️  Changez le mot de passe après la première connexion!");

    process.exit(0);
  } catch (error) {
    console.error("✗ Erreur:", error.message);
    process.exit(1);
  }
};

seedAdmin();
