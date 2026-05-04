const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    const exists = await User.findOne({ email: "manager@swastik.com" });

    if (exists) {
      console.log("Company Manager already exists");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash("123456", 10);

    await User.create({
      name: "Company Manager",
      email: "manager@swastik.com",
      password: hashedPassword,
      role: "companyManager",
    });

    console.log("✅ Company Manager created successfully");
    console.log("Email: manager@swastik.com");
    console.log("Password: 123456");

    process.exit();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

seed();