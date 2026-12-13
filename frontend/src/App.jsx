
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  GraduationCap,
  Search,
  Pencil,
  Trash2,
  BookOpen,
  Menu,
  X,
  Bell,
  Plus,
  ArrowUpRight,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "./App.css";

const API_URL = "http://localhost:5000/api/students";

const emptyForm = {
  studentName: "",
  rollNumber: "",
  email: "",
  department: "",
  semester: "",
  section: "",
  contactNumber: "",
  address: "",
};

const chartColors = [
  "#F59E0B",
  "#3B82F6",
  "#8B5CF6",
  "#10B981",
  "#EC4899",
  "#06B6D4",
  "#EF4444",
  "#84CC16",
];

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <span className="stat-title">{title}</span>
        <h2>{value}</h2>
        <span className="stat-description">{description}</span>
      </div>

      <div className={`stat-icon ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

function StudentTable({ students, onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="table student-table align-middle">
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>ROLL NUMBER</th>
            <th>DEPARTMENT</th>
            <th>SEMESTER</th>
            <th>SECTION</th>
            <th>CONTACT</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="7" className="empty-state">
                <Users size={38} />
                <h5>No students found</h5>
                <p>Add a student or change your search.</p>
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student._id}>
                <td>
                  <div className="student-profile">
                    <div className="student-avatar">
                      {student.studentName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{student.studentName}</strong>
                      <small>{student.email}</small>
                    </div>
                  </div>
                </td>

                <td>{student.rollNumber}</td>
                <td>{student.department}</td>
                <td>{student.semester}</td>

                <td>
                  <span className="section-badge">
                    {student.section}
                  </span>
                </td>

                <td>{student.contactNumber}</td>

                <td>
                  <div className="action-buttons">
                    <button
                      className="icon-button edit-button"
                      title="Edit student"
                      onClick={() => onEdit(student)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="icon-button delete-button"
                      title="Delete student"
                      onClick={() => onDelete(student._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function App() {
  
  const [activePage, setActivePage] = useState("dashboard");
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("student-theme") || "dark"
  );

  // Calculate dashboard statistics
  const totalStudents = students.length;

  const totalDepartments = new Set(
    students
      .map((student) => student.department?.trim())
      .filter(Boolean)
  ).size;

  const averageSemester =
    totalStudents > 0
      ? (
          students.reduce(
            (total, student) => total + Number(student.semester || 0),
            0
          ) / totalStudents
        ).toFixed(1)
      : "0.0";

  const departmentCounts = students.reduce((acc, student) => {
    const department = student.department?.trim() || "Other";
    acc[department] = (acc[department] || 0) + 1;
    return acc;
  }, {});

  const mostPopularDepartment =
    Object.entries(departmentCounts).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0] || "N/A";

  // Department chart data
  const departmentChartData = Object.entries(departmentCounts).map(
    ([department, count]) => ({
      department,
      count,
    })
  );

  // Semester chart data
  const semesterCounts = students.reduce((acc, student) => {
    const semester = Number(student.semester);

    if (semester) {
      const label = `Semester ${semester}`;
      acc[label] = (acc[label] || 0) + 1;
    }

    return acc;
  }, {});

  const semesterChartData = Object.entries(semesterCounts)
    .sort(
      (a, b) =>
        Number(a[0].replace("Semester ", "")) -
        Number(b[0].replace("Semester ", ""))
    )
    .map(([semester, count]) => ({
      semester,
      count,
    }));

  // Display messages
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    setTimeout(() => {
      setMessage("");
    }, 3500);
  };

  // Get students from MongoDB through API
  const getStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load students");
      }
      console.log("API RESPONSE:", result);
console.log("STUDENT DATA:", result.data);

      setStudents(result.data || []);
    } catch (error) {
      showMessage(
        error.message || "Unable to load students",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    getStudents();
  }, []);

  // Save theme
  useEffect(() => {
    localStorage.setItem("student-theme", theme);
  }, [theme]);

  // Search students
  useEffect(() => {
    let isActive = true;

    const searchStudents = async () => {
      try {
        if (!search.trim()) {
  setFilteredStudents([...students]);
  return;
}

        const params = new URLSearchParams({
          name: search.trim(),
          rollNumber: search.trim(),
        });

        const response = await fetch(
          `${API_URL}/search?${params.toString()}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Search failed");
        }

        if (isActive) {
          setFilteredStudents(result.data || []);
        }
      } catch (error) {
        if (isActive) {
          showMessage(error.message, "error");
        }
      }
    };

    searchStudents();

    return () => {
      isActive = false;
    };
  }, [students, search]);

  // Theme toggle
  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "dark" ? "light" : "dark"
    );
  };

  // Handle form inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Validate form
  const validateStudent = () => {
    const requiredFields = Object.entries(form);

    if (
      requiredFields.some(([key, value]) =>
        !String(value).trim()
      )
    ) {
      showMessage("Please fill in all required fields.", "error");
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(form.email)) {
      showMessage("Please enter a valid email address.", "error");
      return false;
    }

    const duplicateRoll = students.some(
      (student) =>
        student.rollNumber.toLowerCase() ===
          form.rollNumber.trim().toLowerCase() &&
        student._id !== editingId
    );

    if (duplicateRoll) {
      showMessage("This roll number already exists.", "error");
      return false;
    }

    return true;
  };

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStudent()) return;

    try {
      setLoading(true);

      const studentData = {
        ...form,
        semester: Number(form.semester),
      };

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
      }

      await getStudents();

      showMessage(
        editingId
          ? "Student record updated successfully!"
          : "New student added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);
      setActivePage("students");
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setForm({
      studentName: student.studentName,
      rollNumber: student.rollNumber,
      email: student.email,
      department: student.department,
      semester: String(student.semester),
      section: student.section,
      contactNumber: student.contactNumber,
      address: student.address,
    });

    setEditingId(student._id);
    setActivePage("add");
  };

  // Delete student
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      await getStudents();

      showMessage("Student deleted successfully!");
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // Open add student form
  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setActivePage("add");
  };

  const navigation = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "students",
      label: "All Students",
      icon: Users,
    },
    {
      id: "add",
      label: "Add Student",
      icon: UserPlus,
    },
  ];

  return (
    <div className="app-layout" data-theme={theme}>
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-logo">
            <GraduationCap size={27} />
          </div>

          <div>
            <h4>EduManage</h4>
            <span>STUDENT PORTAL</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-heading">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.id);
                  setSidebarOpen(false);

                  if (item.id === "add") {
                    setForm(emptyForm);
                    setEditingId(null);
                  }
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <BookOpen size={23} />
            <strong>Student Records</strong>
            <p>
              Manage student information in one place.
            </p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>System Admin</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
          >
            {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>

          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={23} />
          </button>

          <div>
            <span className="breadcrumb">
              Student Management /{" "}
            </span>

            <strong>
              {activePage === "dashboard"
                ? "Dashboard"
                : activePage === "students"
                ? "All Students"
                : editingId
                ? "Update Student"
                : "Add Student"}
            </strong>
          </div>

          <div className="topbar-right">
            <div className="topbar-date">
              <span>ACADEMIC MANAGEMENT SYSTEM</span>
            </div>

            <button className="notification-button">
              <Bell size={20} />
              <span />
            </button>

            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          {message && (
            <div className={`alert-message ${messageType}`}>
              {messageType === "success" ? (
                <CheckCircle size={19} />
              ) : (
                <AlertCircle size={19} />
              )}
              {message}
            </div>
          )}

          {loading && (
            <div className="loading-message">
              Loading...
            </div>
          )}

          {/* DASHBOARD */}
          {activePage === "dashboard" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">OVERVIEW</span>
                  <h1>Dashboard</h1>
                  <p>
                    Welcome back! Here's your student management overview.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={openAddForm}
                >
                  <Plus size={18} /> Add New Student
                </button>
              </div>

              {/* UPDATED STATISTICS */}
              <div className="stats-grid">
                <StatCard
                  title="Total Students"
                  value={totalStudents}
                  icon={Users}
                  color="blue"
                  description="Registered student records"
                />

                <StatCard
                  title="Total Departments"
                  value={totalDepartments}
                  icon={BookOpen}
                  color="purple"
                  description="Unique academic departments"
                />

                <StatCard
                  title="Average Semester"
                  value={averageSemester}
                  icon={GraduationCap}
                  color="orange"
                  description="Average student semester"
                />

                <StatCard
                  title="Top Department"
                  value={mostPopularDepartment}
                  icon={ArrowUpRight}
                  color="green"
                  description={
                    totalStudents > 0
                      ? `${departmentCounts[mostPopularDepartment]} students enrolled`
                      : "No department data available"
                  }
                />
              </div>

              {/* DASHBOARD CHARTS */}
              <div className="charts-grid">
                <section className="content-card chart-card">
                  <div className="card-heading">
                    <div>
                      <h3>Students by Department</h3>
                      <p>
                        Department-wise student distribution
                      </p>
                    </div>

                    <div className="chart-heading-icon">
                      <BookOpen size={21} />
                    </div>
                  </div>

                  {departmentChartData.length === 0 ? (
                    <div className="chart-empty">
                      No student data available yet.
                    </div>
                  ) : (
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={departmentChartData}
                          layout="vertical"
                          margin={{
                            top: 10,
                            right: 25,
                            left: 15,
                            bottom: 10,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--chart-grid)"
                            horizontal={false}
                          />

                          <XAxis
                            type="number"
                            allowDecimals={false}
                            stroke="var(--chart-text)"
                          />

                          <YAxis
                            type="category"
                            dataKey="department"
                            width={145}
                            tick={{
                              fill: "var(--chart-text)",
                              fontSize: 11,
                            }}
                            axisLine={false}
                            tickLine={false}
                          />

                          <Tooltip
                            contentStyle={{
                              backgroundColor: "var(--chart-tooltip-bg)",
                              border: "1px solid var(--chart-grid)",
                              borderRadius: "10px",
                              color: "var(--chart-text)",
                            }}
                            formatter={(value) => [
                              value,
                              "Students",
                            ]}
                          />

                          <Bar
                            dataKey="count"
                            name="Students"
                            fill="#F59E0B"
                            radius={[0, 6, 6, 0]}
                            barSize={24}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </section>

                <section className="content-card chart-card">
                  <div className="card-heading">
                    <div>
                      <h3>Students by Semester</h3>
                      <p>
                        Semester-wise student distribution
                      </p>
                    </div>

                    <div className="chart-heading-icon">
                      <GraduationCap size={22} />
                    </div>
                  </div>

                  {semesterChartData.length === 0 ? (
                    <div className="chart-empty">
                      No student data available yet.
                    </div>
                  ) : (
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={semesterChartData}
                            dataKey="count"
                            nameKey="semester"
                            cx="50%"
                            cy="45%"
                            outerRadius={105}
                            innerRadius={55}
                            paddingAngle={3}
                            label={({ percent }) =>
                              `${(percent * 100).toFixed(0)}%`
                            }
                          >
                            {semesterChartData.map((entry, index) => (
                              <Cell
                                key={`semester-${index}`}
                                fill={
                                  chartColors[
                                    index % chartColors.length
                                  ]
                                }
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            contentStyle={{
                              backgroundColor: "var(--chart-tooltip-bg)",
                              border: "1px solid var(--chart-grid)",
                              borderRadius: "10px",
                              color: "var(--chart-text)",
                            }}
                            formatter={(value) => [
                              value,
                              "Students",
                            ]}
                          />

                          <Legend
                            verticalAlign="bottom"
                            height={35}
                            wrapperStyle={{
                              color: "var(--chart-text)",
                              fontSize: "12px",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </section>
              </div>

              {/* RECENT STUDENTS */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Recent Students</h3>
                    <p>
                      Recently added student records
                    </p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("students")}
                  >
                    View All Students{" "}
                    <ArrowUpRight size={17} />
                  </button>
                </div>

                <StudentTable
                  students={students.slice(-5).reverse()}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </section>

              <div className="dashboard-footer">
                <GraduationCap size={19} />
                Student Record Management System
                <span>Admin Dashboard</span>
              </div>
            </>
          )}

          {/* ALL STUDENTS */}
          {activePage === "students" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    RECORD MANAGEMENT
                  </span>
                  <h1>All Students</h1>
                  <p>
                    View, search, edit and manage student records.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={openAddForm}
                >
                  <Plus size={18} /> Add New Student
                </button>
              </div>

              <section className="content-card">
                <div className="card-heading students-heading">
                  <div>
                    <h3>Student Directory</h3>
                    <p>
                      {students.length} total student records
                    </p>
                  </div>

                  <div className="search-box">
                    <Search size={19} />

                    <input
                      type="text"
                      placeholder="Search name or roll number..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />

                    {search && (
                      <button onClick={() => setSearch("")}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <StudentTable
                  students={filteredStudents}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </section>
            </>
          )}

          {/* ADD / UPDATE STUDENT */}
          {activePage === "add" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    STUDENT INFORMATION
                  </span>

                  <h1>
                    {editingId
                      ? "Update Student"
                      : "Add New Student"}
                  </h1>

                  <p>
                    {editingId
                      ? "Update the student's information below."
                      : "Enter the student details to create a new record."}
                  </p>
                </div>
              </div>

              <section className="content-card form-card">
                <div className="card-heading">
                  <div>
                    <h3>Student Details</h3>
                    <p>All fields are required.</p>
                  </div>

                  <div className="form-icon">
                    <GraduationCap size={25} />
                  </div>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="form-section-title">
                    PERSONAL INFORMATION
                  </div>

                  <div className="form-grid">
                    <div className="form-field">
                      <label>Student Name *</label>
                      <input
                        name="studentName"
                        value={form.studentName}
                        onChange={handleInputChange}
                        placeholder="Enter full name"
                      />
                    </div>

                    <div className="form-field">
                      <label>Roll Number *</label>
                      <input
                        name="rollNumber"
                        value={form.rollNumber}
                        onChange={handleInputChange}
                        placeholder="e.g. BSCS-2026-001"
                      />
                    </div>

                    <div className="form-field">
                      <label>Email Address *</label>
                      <div className="input-with-icon">
                        <Mail size={17} />
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleInputChange}
                          placeholder="student@example.com"
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Contact Number *</label>
                      <div className="input-with-icon">
                        <Phone size={17} />
                        <input
                          name="contactNumber"
                          value={form.contactNumber}
                          onChange={handleInputChange}
                          placeholder="03XXXXXXXXX"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-section-title academic-title">
                    ACADEMIC INFORMATION
                  </div>

                  <div className="form-grid">
                    <div className="form-field">
                      <label>Department *</label>
                      <select
                        name="department"
                        value={form.department}
                        onChange={handleInputChange}
                      >
                        <option value="">
                          Select department
                        </option>
                        <option value="Computer Science">
                          Computer Science
                        </option>
                        <option value="Software Engineering">
                          Software Engineering
                        </option>
                        <option value="Information Technology">
                          Information Technology
                        </option>
                        <option value="Artificial Intelligence">
                          Artificial Intelligence
                        </option>
                        <option value="Data Science">
                          Data Science
                        </option>
                        <option value="Electrical Engineering">
                          Electrical Engineering
                        </option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Semester *</label>
                      <select
                        name="semester"
                        value={form.semester}
                        onChange={handleInputChange}
                      >
                        <option value="">
                          Select semester
                        </option>

                        {[1, 2, 3, 4, 5, 6, 7, 8].map(
                          (number) => (
                            <option key={number} value={number}>
                              Semester {number}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Section *</label>
                      <select
                        name="section"
                        value={form.section}
                        onChange={handleInputChange}
                      >
                        <option value="">
                          Select section
                        </option>
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                        <option value="C">Section C</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-section-title academic-title">
                    ADDRESS INFORMATION
                  </div>

                  <div className="form-field">
                    <label>Complete Address *</label>

                    <div className="input-with-icon address-input">
                      <MapPin size={17} />
                      <input
                        name="address"
                        value={form.address}
                        onChange={handleInputChange}
                        placeholder="Enter complete address"
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={() => {
                        setForm(emptyForm);
                        setEditingId(null);
                        setActivePage("students");
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={loading}
                    >
                      <CheckCircle size={18} />

                      {loading
                        ? "Please wait..."
                        : editingId
                        ? "Update Student"
                        : "Save Student"}
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
