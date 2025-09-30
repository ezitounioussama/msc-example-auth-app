const mongoose = require("mongoose");
const User = require("../models/User");
require("dotenv").config();

// Function to create a new user
const createUser = async (email, password) => {
  try {
    // Connect to MongoDB
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/msc-auth-app";
    await mongoose.connect(mongoURI);
    console.log("Connected to MongoDB");

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`❌ User with email "${email}" already exists`);
      return;
    }

    // Create new user
    const user = new User({
      email,
      password,
    });

    await user.save();
    console.log(`✅ User created successfully:`);
    console.log(`   Email: ${user.email}`);
    console.log(`   ID: ${user._id}`);
    console.log(`   Created: ${user.createdAt}`);
  } catch (error) {
    console.error("❌ Error creating user:", error.message);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      console.error("Validation errors:", messages.join(", "));
    }
  } finally {
    // Close database connection
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 2) {
  console.log("Usage: node createUser.js <email> <password>");
  console.log("Example: node createUser.js user@example.com mypassword123");
  process.exit(1);
}

const [email, password] = args;

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  console.error("❌ Please provide a valid email address");
  process.exit(1);
}

// Validate password length
if (password.length < 6) {
  console.error("❌ Password must be at least 6 characters long");
  process.exit(1);
}

// Create the user
createUser(email, password);
