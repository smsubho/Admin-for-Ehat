import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000/api";
const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    Number(value) || 0
  );

const emptyCourse = { title: "", category: "", instructorId: "", price: "" };
const emptyInstructor = { name: "", expertise: "" };
const emptyStudent = { name: "", email: "", status: "active" };
const emptyEnrollment = { studentId: "", courseId: "", progress: "" };
const emptyAdmission = { studentName: "", email: "", courseId: "", feePaid: "", status: "pending" };

function App() {
  const [data, setData] = useState({
    stats: {},
    courses: [],
    instructors: [],
    students: [],
    enrollments: [],
    admissions: []
  });
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [instructorForm, setInstructorForm] = useState(emptyInstructor);
  const [studentForm, setStudentForm] = useState(emptyStudent);
  const [enrollmentForm, setEnrollmentForm] = useState(emptyEnrollment);
  const [admissionForm, setAdmissionForm] = useState(emptyAdmission);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const instructorById = useMemo(
    () => Object.fromEntries(data.instructors.map((instructor) => [instructor.id, instructor])),
    [data.instructors]
  );

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_BASE}/dashboard`);
      if (!response.ok) {
        throw new Error("Unable to load admin data.");
      }
      const payload = await response.json();
      setData({
        stats: payload.stats || {},
        courses: payload.courses || [],
        instructors: payload.instructors || [],
        students: payload.students || [],
        enrollments: payload.enrollments || [],
        admissions: payload.admissions || []
      });
    } catch (fetchError) {
      setError(fetchError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const submitCourse = async (event) => {
    event.preventDefault();
    const isEditing = Boolean(editingCourseId);
    const endpoint = isEditing ? `${API_BASE}/courses/${editingCourseId}` : `${API_BASE}/courses`;
    const method = isEditing ? "PUT" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...courseForm,
        instructorId: Number(courseForm.instructorId),
        price: Number(courseForm.price) || 0
      })
    });

    if (!response.ok) {
      const issue = await response.json();
      setError(issue.message || "Course save failed.");
      return;
    }

    setCourseForm(emptyCourse);
    setEditingCourseId(null);
    fetchDashboard();
  };

  const handleEditCourse = (course) => {
    setEditingCourseId(course.id);
    setCourseForm({
      title: course.title,
      category: course.category,
      instructorId: String(course.instructorId),
      price: String(course.price)
    });
  };

  const handleDeleteCourse = async (id) => {
    const response = await fetch(`${API_BASE}/courses/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Could not delete course.");
      return;
    }
    fetchDashboard();
  };

  const createInstructor = async (event) => {
    event.preventDefault();
    const response = await fetch(`${API_BASE}/instructors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(instructorForm)
    });
    if (!response.ok) {
      setError("Could not add instructor.");
      return;
    }
    setInstructorForm(emptyInstructor);
    fetchDashboard();
  };

  const createStudent = async (event) => {
    event.preventDefault();
    const response = await fetch(`${API_BASE}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(studentForm)
    });
    if (!response.ok) {
      setError("Could not add student.");
      return;
    }
    setStudentForm(emptyStudent);
    fetchDashboard();
  };

  const createEnrollment = async (event) => {
    event.preventDefault();
    const response = await fetch(`${API_BASE}/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...enrollmentForm,
        studentId: Number(enrollmentForm.studentId),
        courseId: Number(enrollmentForm.courseId),
        progress: Number(enrollmentForm.progress) || 0
      })
    });
    if (!response.ok) {
      setError("Could not create enrollment.");
      return;
    }
    setEnrollmentForm(emptyEnrollment);
    fetchDashboard();
  };

  const createAdmission = async (event) => {
    event.preventDefault();
    const response = await fetch(`${API_BASE}/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...admissionForm,
        courseId: Number(admissionForm.courseId),
        feePaid: Number(admissionForm.feePaid) || 0
      })
    });
    if (!response.ok) {
      const issue = await response.json();
      setError(issue.message || "Could not create admission.");
      return;
    }
    setAdmissionForm(emptyAdmission);
    fetchDashboard();
  };

  if (loading) {
    return <div className="status-view">Loading admin panel...</div>;
  }

  return (
    <main className="panel-wrap">
      <header className="panel-header">
        <h1>EHAT Global Admin Panel</h1>
        <p>Manage courses, instructors, students, and enrollments for your edtech platform.</p>
      </header>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="stats-grid">
        <article className="stat-card">
          <h3>Total Courses</h3>
          <strong>{data.stats.totalCourses}</strong>
        </article>
        <article className="stat-card">
          <h3>Total Instructors</h3>
          <strong>{data.stats.totalInstructors}</strong>
        </article>
        <article className="stat-card">
          <h3>Total Students</h3>
          <strong>{data.stats.totalStudents}</strong>
        </article>
        <article className="stat-card">
          <h3>Active Students</h3>
          <strong>{data.stats.activeStudents}</strong>
        </article>
        <article className="stat-card">
          <h3>Total Enrollments</h3>
          <strong>{data.stats.totalEnrollments}</strong>
        </article>
        <article className="stat-card">
          <h3>Total Admissions</h3>
          <strong>{data.stats.totalAdmissions}</strong>
        </article>
        <article className="stat-card">
          <h3>Avg Course Price</h3>
          <strong>{formatINR(data.stats.averageCoursePrice)}</strong>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel-card">
          <h2>Add Course Section</h2>
          <p>{editingCourseId ? "Editing selected course" : "Create a new course for the platform"}</p>
          <form onSubmit={submitCourse} className="form-grid">
            <input
              type="text"
              placeholder="Course title"
              value={courseForm.title}
              onChange={(event) => setCourseForm({ ...courseForm, title: event.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Category"
              value={courseForm.category}
              onChange={(event) => setCourseForm({ ...courseForm, category: event.target.value })}
              required
            />
            <select
              value={courseForm.instructorId}
              onChange={(event) => setCourseForm({ ...courseForm, instructorId: event.target.value })}
              required
            >
              <option value="">Select instructor</option>
              {data.instructors.map((instructor) => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Price (INR)"
              value={courseForm.price}
              onChange={(event) => setCourseForm({ ...courseForm, price: event.target.value })}
              min="0"
            />
            <button type="submit">{editingCourseId ? "Update Course" : "Create Course"}</button>
            {editingCourseId ? (
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setEditingCourseId(null);
                  setCourseForm(emptyCourse);
                }}
              >
                Cancel Edit
              </button>
            ) : null}
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Instructor</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.courses.map((course) => (
                  <tr key={course.id}>
                    <td>{course.title}</td>
                    <td>{course.category}</td>
                    <td>{instructorById[course.instructorId]?.name || "-"}</td>
                    <td>{formatINR(course.price)}</td>
                    <td className="row-actions">
                      <button type="button" onClick={() => handleEditCourse(course)}>
                        Edit
                      </button>
                      <button type="button" className="danger" onClick={() => handleDeleteCourse(course.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel-card">
          <h2>Add Instructor</h2>
          <form onSubmit={createInstructor} className="form-grid compact">
            <input
              type="text"
              placeholder="Instructor name"
              value={instructorForm.name}
              onChange={(event) => setInstructorForm({ ...instructorForm, name: event.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Expertise"
              value={instructorForm.expertise}
              onChange={(event) => setInstructorForm({ ...instructorForm, expertise: event.target.value })}
              required
            />
            <button type="submit">Add Instructor</button>
          </form>
          <ul className="list">
            {data.instructors.map((instructor) => (
              <li key={instructor.id}>
                <strong>{instructor.name}</strong> - {instructor.expertise}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel-card">
          <h2>Admission Section</h2>
          <form onSubmit={createAdmission} className="form-grid compact">
            <input
              type="text"
              placeholder="Student full name"
              value={admissionForm.studentName}
              onChange={(event) => setAdmissionForm({ ...admissionForm, studentName: event.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Student email"
              value={admissionForm.email}
              onChange={(event) => setAdmissionForm({ ...admissionForm, email: event.target.value })}
              required
            />
            <select
              value={admissionForm.courseId}
              onChange={(event) => setAdmissionForm({ ...admissionForm, courseId: event.target.value })}
              required
            >
              <option value="">Select course</option>
              {data.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Admission fee (INR)"
              value={admissionForm.feePaid}
              onChange={(event) => setAdmissionForm({ ...admissionForm, feePaid: event.target.value })}
              min="0"
            />
            <select
              value={admissionForm.status}
              onChange={(event) => setAdmissionForm({ ...admissionForm, status: event.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
            </select>
            <button type="submit">Create Admission</button>
          </form>
          <ul className="list">
            {(data.admissions || []).map((admission) => (
              <li key={admission.id}>
                <strong>{admission.studentName}</strong> - {admission.courseTitle} ({formatINR(admission.feePaid)}) [
                {admission.status}]
              </li>
            ))}
          </ul>
        </article>

        <article className="panel-card">
          <h2>Add Student</h2>
          <form onSubmit={createStudent} className="form-grid compact">
            <input
              type="text"
              placeholder="Student name"
              value={studentForm.name}
              onChange={(event) => setStudentForm({ ...studentForm, name: event.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Student email"
              value={studentForm.email}
              onChange={(event) => setStudentForm({ ...studentForm, email: event.target.value })}
              required
            />
            <select
              value={studentForm.status}
              onChange={(event) => setStudentForm({ ...studentForm, status: event.target.value })}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button type="submit">Add Student</button>
          </form>
          <ul className="list">
            {data.students.map((student) => (
              <li key={student.id}>
                <strong>{student.name}</strong> ({student.status}) - {student.email}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel-card">
          <h2>Create Enrollment</h2>
          <form onSubmit={createEnrollment} className="form-grid compact">
            <select
              value={enrollmentForm.studentId}
              onChange={(event) => setEnrollmentForm({ ...enrollmentForm, studentId: event.target.value })}
              required
            >
              <option value="">Select student</option>
              {data.students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name}
                </option>
              ))}
            </select>
            <select
              value={enrollmentForm.courseId}
              onChange={(event) => setEnrollmentForm({ ...enrollmentForm, courseId: event.target.value })}
              required
            >
              <option value="">Select course</option>
              {data.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              max="100"
              placeholder="Progress %"
              value={enrollmentForm.progress}
              onChange={(event) => setEnrollmentForm({ ...enrollmentForm, progress: event.target.value })}
            />
            <button type="submit">Create Enrollment</button>
          </form>
          <ul className="list">
            {data.enrollments.map((enrollment) => (
              <li key={enrollment.id}>
                <strong>{enrollment.studentName}</strong> {"->"} {enrollment.courseTitle} ({enrollment.progress}%)
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}

export default App;
