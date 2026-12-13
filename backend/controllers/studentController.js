
const Student = require("../models/Student");

// 1. Add Student
const addStudent = async (req, res) => {
  try {
    const {
      studentName,
      rollNumber,
      email,
      department,
      semester,
      section,
      contactNumber,
      address
    } = req.body;

    const existingStudent = await Student.findOne({ rollNumber });

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: "Roll number already exists!"
      });
    }

    const student = await Student.create({
      studentName,
      rollNumber,
      email,
      department,
      semester,
      section,
      contactNumber,
      address
    });

    res.status(201).json({
      success: true,
      message: "Student added successfully!",
      data: student
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Get All Students
const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Get Student By ID
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found!"
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid student ID"
    });
  }
};

// 4. Update Student
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found!"
      });
    }

    res.status(200).json({
      success: true,
      message: "Student updated successfully!",
      data: student
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.code === 11000
        ? "Roll number already exists!"
        : error.message
    });
  }
};

// 5. Delete Student
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found!"
      });
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully!"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid student ID"
    });
  }
};

// 6. Search Student by Name or Roll Number
const searchStudent = async (req, res) => {
  try {
    const { name, rollNumber } = req.query;

    if (!name && !rollNumber) {
      return res.status(400).json({
        success: false,
        message: "Please enter a name or roll number to search"
      });
    }

    const searchConditions = [];

    if (name) {
      searchConditions.push({
        studentName: { $regex: name, $options: "i" }
      });
    }

    if (rollNumber) {
      searchConditions.push({
        rollNumber: { $regex: rollNumber, $options: "i" }
      });
    }

    const students = await Student.find({
      $or: searchConditions
    });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  searchStudent
};
