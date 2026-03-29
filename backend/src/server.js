const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let instructors = [
  { id: 1, name: "Ava Johnson", expertise: "Web Development" },
  { id: 2, name: "Liam Patel", expertise: "Data Science" },
  { id: 3, name: "Noah Kim", expertise: "Cybersecurity" }
];

let courses = [
  { id: 1, title: "React Masterclass", category: "Development", instructorId: 1, price: 49 },
  { id: 2, title: "Node.js for APIs", category: "Development", instructorId: 1, price: 39 },
  { id: 3, title: "SQL for Analytics", category: "Data", instructorId: 2, price: 35 }
];

let students = [
  { id: 1, name: "Emma Clark", email: "emma@ehatglobal.com", status: "active" },
  { id: 2, name: "Olivia Smith", email: "olivia@ehatglobal.com", status: "active" },
  { id: 3, name: "Aarav Das", email: "aarav@ehatglobal.com", status: "inactive" }
];

let enrollments = [
  { id: 1, studentId: 1, courseId: 1, progress: 72 },
  { id: 2, studentId: 2, courseId: 2, progress: 35 },
  { id: 3, studentId: 1, courseId: 3, progress: 18 }
];

let admissions = [
  { id: 1, studentName: "Emma Clark", email: "emma@ehatglobal.com", courseId: 1, feePaid: 4999, status: "approved" },
  { id: 2, studentName: "Aarav Das", email: "aarav@ehatglobal.com", courseId: 2, feePaid: 2999, status: "pending" }
];

const getStats = () => {
  const activeStudents = students.filter((student) => student.status === "active").length;
  const averagePrice = courses.length
    ? Math.round(courses.reduce((sum, course) => sum + Number(course.price), 0) / courses.length)
    : 0;
  const averageProgress = enrollments.length
    ? Math.round(enrollments.reduce((sum, enrollment) => sum + enrollment.progress, 0) / enrollments.length)
    : 0;

  return {
    totalCourses: courses.length,
    totalInstructors: instructors.length,
    totalStudents: students.length,
    activeStudents,
    totalEnrollments: enrollments.length,
    totalAdmissions: admissions.length,
    averageCoursePrice: averagePrice,
    averageProgress
  };
};

const buildEnrollmentView = (enrollment) => {
  const student = students.find((item) => item.id === enrollment.studentId);
  const course = courses.find((item) => item.id === enrollment.courseId);
  return {
    ...enrollment,
    studentName: student ? student.name : "Unknown student",
    courseTitle: course ? course.title : "Unknown course"
  };
};

const buildAdmissionView = (admission) => {
  const course = courses.find((item) => item.id === admission.courseId);
  return {
    ...admission,
    courseTitle: course ? course.title : "Unknown course"
  };
};

const nextId = (items) => (items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "ehat-global-admin-api" });
});

app.get("/api/dashboard", (req, res) => {
  res.json({
    stats: getStats(),
    courses,
    instructors,
    students,
    enrollments: enrollments.map(buildEnrollmentView),
    admissions: admissions.map(buildAdmissionView)
  });
});

app.get("/api/courses", (req, res) => {
  res.json(courses);
});

app.post("/api/courses", (req, res) => {
  const { title, category, instructorId, price } = req.body;
  if (!title || !category || !instructorId) {
    return res.status(400).json({ message: "title, category, and instructorId are required." });
  }

  const instructorExists = instructors.some((instructor) => instructor.id === Number(instructorId));
  if (!instructorExists) {
    return res.status(400).json({ message: "instructorId does not exist." });
  }

  const newCourse = {
    id: nextId(courses),
    title: String(title).trim(),
    category: String(category).trim(),
    instructorId: Number(instructorId),
    price: Number(price) || 0
  };

  courses.push(newCourse);
  res.status(201).json(newCourse);
});

app.put("/api/courses/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Course not found." });
  }

  const { title, category, instructorId, price } = req.body;
  courses[index] = {
    ...courses[index],
    title: title ?? courses[index].title,
    category: category ?? courses[index].category,
    instructorId: instructorId ? Number(instructorId) : courses[index].instructorId,
    price: price !== undefined ? Number(price) : courses[index].price
  };

  res.json(courses[index]);
});

app.delete("/api/courses/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = courses.some((course) => course.id === id);
  if (!existing) {
    return res.status(404).json({ message: "Course not found." });
  }

  courses = courses.filter((course) => course.id !== id);
  enrollments = enrollments.filter((enrollment) => enrollment.courseId !== id);
  res.json({ message: "Course deleted." });
});

app.get("/api/instructors", (req, res) => {
  res.json(instructors);
});

app.post("/api/instructors", (req, res) => {
  const { name, expertise } = req.body;
  if (!name || !expertise) {
    return res.status(400).json({ message: "name and expertise are required." });
  }
  const newInstructor = { id: nextId(instructors), name: String(name).trim(), expertise: String(expertise).trim() };
  instructors.push(newInstructor);
  res.status(201).json(newInstructor);
});

app.get("/api/students", (req, res) => {
  res.json(students);
});

app.post("/api/students", (req, res) => {
  const { name, email, status } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: "name and email are required." });
  }

  const newStudent = {
    id: nextId(students),
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    status: status === "inactive" ? "inactive" : "active"
  };

  students.push(newStudent);
  res.status(201).json(newStudent);
});

app.get("/api/enrollments", (req, res) => {
  res.json(enrollments.map(buildEnrollmentView));
});

app.post("/api/enrollments", (req, res) => {
  const { studentId, courseId, progress } = req.body;

  if (!studentId || !courseId) {
    return res.status(400).json({ message: "studentId and courseId are required." });
  }
  if (!students.some((student) => student.id === Number(studentId))) {
    return res.status(400).json({ message: "studentId does not exist." });
  }
  if (!courses.some((course) => course.id === Number(courseId))) {
    return res.status(400).json({ message: "courseId does not exist." });
  }

  const newEnrollment = {
    id: nextId(enrollments),
    studentId: Number(studentId),
    courseId: Number(courseId),
    progress: Math.max(0, Math.min(100, Number(progress) || 0))
  };

  enrollments.push(newEnrollment);
  res.status(201).json(buildEnrollmentView(newEnrollment));
});

app.get("/api/admissions", (req, res) => {
  res.json(admissions.map(buildAdmissionView));
});

app.post("/api/admissions", (req, res) => {
  const { studentName, email, courseId, feePaid, status } = req.body;

  if (!studentName || !email || !courseId) {
    return res.status(400).json({ message: "studentName, email, and courseId are required." });
  }
  if (!courses.some((course) => course.id === Number(courseId))) {
    return res.status(400).json({ message: "courseId does not exist." });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingStudent = students.find((student) => student.email === normalizedEmail);
  if (!existingStudent) {
    students.push({
      id: nextId(students),
      name: String(studentName).trim(),
      email: normalizedEmail,
      status: "active"
    });
  }

  const newAdmission = {
    id: nextId(admissions),
    studentName: String(studentName).trim(),
    email: normalizedEmail,
    courseId: Number(courseId),
    feePaid: Number(feePaid) || 0,
    status: status === "approved" ? "approved" : "pending"
  };

  admissions.push(newAdmission);
  res.status(201).json(buildAdmissionView(newAdmission));
});

app.listen(PORT, () => {
  console.log(`Admin API running on http://localhost:${PORT}`);
});
