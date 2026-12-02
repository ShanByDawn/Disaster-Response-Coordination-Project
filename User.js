const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // Name shown for the account.
    name: {
      type: String,
      required: [true, "A name is required."],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    // User's email address.
    email: {
      type: String,
      required: [true, "An email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email address."],
    },
    // Credential used to authenticate the account.
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 128,
    },
    // User's role.
    role: {
      type: String,
      enum: ["Resident", "Volunteer", "Manager"],
      default: "Resident",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
