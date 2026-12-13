
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true
    },

    rollNumber: {
      type: String,
      required: [true, "Roll number is required"],
      unique: true,
      trim: true
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"]
    },

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true
    },

    semester: {
      type: Number,
      required: [true, "Semester is required"],
      min: 1,
      max: 8
    },

    section: {
      type: String,
      required: [true, "Section is required"],
      trim: true
    },

    contactNumber: {
      type: String,
      required: [true, "Contact number is required"],
      trim: true
    },

    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Student", studentSchema);
