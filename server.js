const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const path = require("path");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static files from "public"
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Maanytasql19',
  database: 'student_registration'
});

db.connect(err => {
  if (err) throw err;
  console.log('MySQL Connected...');
});

// -------- ROUTES --------

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/view', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'view.html'));
});

app.get('/update', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'update.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'about.html'));
});

// -------- DATABASE ROUTES --------

// Get courses for dropdown
app.get('/courses', (req, res) => {
  const sql = 'SELECT course_id, course_name FROM courses ORDER BY course_name';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json([]);
    res.json(results);
  });
});

// Insert new student
app.post('/register', (req, res) => {
  const { first_name, last_name, email, dob, gender, username, password, course_id } = req.body;

  const studentSql = 'INSERT INTO students (first_name, last_name, email, dob, gender) VALUES (?, ?, ?, ?, ?)';
  db.query(studentSql, [first_name, last_name, email, dob, gender], (err, result) => {
    if (err) throw err;
    const student_id = result.insertId;

    const accSql = 'INSERT INTO accounts (student_id, username, password) VALUES (?, ?, ?)';
    db.query(accSql, [student_id, username, password], (err) => {
      if (err) throw err;

      const enrollSql = 'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)';
      db.query(enrollSql, [student_id, course_id], (err) => {
        if (err) throw err;
        res.send("<h2>Student registered successfully! <a href='/'>Go Home</a></h2>");
      });
    });
  });
});

// View all students (JOIN)
app.get('/students', (req, res) => {
  const sql = `
    SELECT s.student_id, s.first_name, s.last_name,
           s.email, c.course_name, a.username
    FROM students s
    JOIN accounts a ON s.student_id = a.student_id
    JOIN enrollments e ON s.student_id = e.student_id
    JOIN courses c ON e.course_id = c.course_id
    ORDER BY s.student_id ASC
  `;
  db.query(sql, (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});

// Update student record
app.put('/update/:id', (req, res) => {
  const { first_name, last_name, email } = req.body;
  const { id } = req.params;

  const sql = 'UPDATE students SET first_name=?, last_name=?, email=? WHERE student_id=?';
  db.query(sql, [first_name, last_name, email, id], (err) => {
    if (err) throw err;
    res.send("Record updated successfully!");
  });
});

// -------- START SERVER --------
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));