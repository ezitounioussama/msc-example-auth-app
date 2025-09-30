const mongoose = require("mongoose");
const User = require("../models/User");
require("dotenv").config();

// Sample users for seeding
const sampleUsers = [
  { email: "admin@example.com", password: "admin123" },
  { email: "user@example.com", password: "user123" },
  { email: "test@example.com", password: "test123" },
  { email: "demo@example.com", password: "demo123" },
];

// Connect to database
const connectDB = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/msc-auth-app";
    await mongoose.connect(mongoURI);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

// Create multiple users
const seedUsers = async () => {
  try {
    console.log("🌱 Seeding users...\n");

    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ email: userData.email });

      if (existingUser) {
        console.log(`⚠️  User "${userData.email}" already exists - skipping`);
        continue;
      }

      const user = new User(userData);
      await user.save();
      console.log(`✅ Created user: ${userData.email}`);
    }

    console.log("\n🎉 Seeding completed!");
  } catch (error) {
    console.error("❌ Error seeding users:", error.message);
  }
};

// List all users
const listUsers = async () => {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 });

    if (users.length === 0) {
      console.log("📭 No users found in the database");
      return;
    }

    console.log(`👥 Found ${users.length} user(s):\n`);

    users.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email}`);
      console.log(`   ID: ${user._id}`);
      console.log(`   Created: ${user.createdAt}`);
      console.log("");
    });
  } catch (error) {
    console.error("❌ Error listing users:", error.message);
  }
};

// Delete all users (use with caution!)
const clearUsers = async () => {
  try {
    const result = await User.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} user(s)`);
  } catch (error) {
    console.error("❌ Error clearing users:", error.message);
  }
};

// Create a single user
const createSingleUser = async (email, password) => {
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`❌ User with email "${email}" already exists`);
      return;
    }

    const user = new User({ email, password });
    await user.save();
    console.log(`✅ User created successfully:`);
    console.log(`   Email: ${user.email}`);
    console.log(`   ID: ${user._id}`);
  } catch (error) {
    console.error("❌ Error creating user:", error.message);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      console.error("Validation errors:", messages.join(", "));
    }
  }
};

// Main function
const main = async () => {
  await connectDB();

  const command = process.argv[2];

  switch (command) {
    case "seed":
      await seedUsers();
      break;

    case "list":
      await listUsers();
      break;

    case "clear":
      console.log("⚠️  This will delete ALL users!");
      await clearUsers();
      break;

    case "create":
      const email = process.argv[3];
      const password = process.argv[4];

      if (!email || !password) {
        console.log("Usage: node userManager.js create <email> <password>");
        break;
      }

      // Validate email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        console.error("❌ Please provide a valid email address");
        break;
      }

      // Validate password
      if (password.length < 6) {
        console.error("❌ Password must be at least 6 characters long");
        break;
      }

      await createSingleUser(email, password);
      break;

    default:
      console.log("User Management Script");
      console.log("======================\n");
      console.log("Available commands:");
      console.log(
        "  node userManager.js seed                    - Create sample users"
      );
      console.log(
        "  node userManager.js list                    - List all users"
      );
      console.log(
        "  node userManager.js create <email> <pass>   - Create a single user"
      );
      console.log(
        "  node userManager.js clear                   - Delete all users (DANGER!)"
      );
      console.log("\nExamples:");
      console.log("  node userManager.js create user@test.com mypassword");
      console.log("  node userManager.js seed");
      console.log("  node userManager.js list");
  }

  await mongoose.disconnect();
  console.log("👋 Disconnected from MongoDB");
};

// Run the script
main().catch((error) => {
  console.error("💥 Script failed:", error.message);
  process.exit(1);
});
