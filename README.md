Imman Fatima-242201037

# Student Record Management System

## Project Overview
The Student Record Management System is a web-based application developed to manage student records efficiently. It allows users to add, view, update, delete, and search student information.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Lucide React

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB
- Mongoose

### API Testing
- Postman

## Main Features
1. Dashboard for student statistics.
2. Add new student records.
3. View all student records.
4. Update existing student information.
5. Delete student records.
6. Search students by name or roll number.
7. Form validation and error handling.
8. MongoDB database integration.

## Student Information
The system stores the following information:
- Student Name
- Roll Number
- Email
- Department
- Semester
- Section
- Contact Number
- Address

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/students | Add a student |
| GET | /api/students | Get all students |
| GET | /api/students/:id | Get student by ID |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student |
| GET | /api/students/search?name=Ali | Search students |

## Installation and Setup

### 1. Clone or Download the Project
Download the project to your computer.

### 2. Backend Setup
Open the backend folder in the terminal and run:

```bash
npm install
```

Create a `.env` file in the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student_management
```

Start the backend server:

```bash
node server.js
```

### 3. Frontend Setup
Open another terminal in the frontend folder and run:

```bash
npm install
npm run dev
```

### 4. Open the Application
Open the frontend URL shown in the terminal, usually:

http://localhost:5173/

## Database
Database Name: student_management

Collection Name: students

MongoDB is used to store student records permanently.

## API Testing
All major CRUD operations and the search API were tested using Postman.

## Conclusion
The Student Record Management System provides an efficient way to manage student information using modern web technologies. It demonstrates frontend development, backend API development, database integration, and API testing.
