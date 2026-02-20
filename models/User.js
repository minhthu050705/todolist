const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      unique: true,
      required: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["admin", "normal"],
      default: "normal"
    }
  },
  { timestamps: true } // tự tạo createdAt, updatedAt
);

module.exports = mongoose.model("User", userSchema);