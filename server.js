require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Seed default courses if empty
async function seedCourses() {
  const count = await prisma.course.count();
  if (count === 0) {
    await prisma.course.createMany({
      data: [
        { title: 'UPSC Civil Services Foundation Batch', examType: 'UPSC', fee: 15000 },
        { title: 'SSC CGL Target 2026 Complete Course', examType: 'SSC', fee: 6000 },
        { title: 'IBPS PO & SBI Clerk Banking Mastery', examType: 'Banking', fee: 5500 },
      ],
    });
  }
}

function layout(title, body, loggedIn = false) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title} - Apex Competitive Academy</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; background: #f8fafc; color: #0f172a; }
    nav { display: flex; gap: 16px; align-items: center; margin-bottom: 24px; padding-bottom: 12px; border-bottom: 1px solid #cbd5e1; }
    nav a { text-decoration: none; color: #2563eb; font-weight: bold; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 16px; }
    label { display: block; margin-top: 12px; font-weight: bold; }
    input[type="text"], input[type="email"], input[type="password"] { width: 100%; padding: 8px; margin-top: 4px; box-sizing: border-box; }
    button { margin-top: 16px; padding: 10px 18px; background: #2563eb; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
    .error { color: #dc2626; font-weight: bold; margin-top: 12px; }
    .success { color: #16a34a; font-weight: bold; margin-top: 12px; }
  </style>
</head>
<body>
  <nav>
    <strong>Apex Competitive Academy</strong>
    ${loggedIn ? `
      <a href="/dashboard">Dashboard</a>
      <a href="/courses">Courses</a>
      <a href="/mock-tests">Mock Tests</a>
      <a href="/results">Results</a>
      <form method="POST" action="/logout" style="display:inline; margin-left:auto;">
        <button type="submit" style="margin-top:0; background:#ef4444;">Logout</button>
      </form>
    ` : `
      <a href="/login">Login</a>
      <a href="/register">Register</a>
    `}
  </nav>
  ${body}
</body>
</html>`;
}

async function getCurrentStudent(req) {
  const email = req.cookies.student_email;
  if (!email) return null;
  return prisma.student.findUnique({ where: { email } });
}

app.get('/', (req, res) => res.redirect('/login'));

// 1. Authentication Routes
app.get('/register', (req, res) => {
  res.send(layout('Register', `
    <div class="card">
      <h1>Student Registration</h1>
      <form method="POST" action="/register">
        <label for="name">Full Name</label>
        <input id="name" name="name" type="text" required />

        <label for="email">Email</label>
        <input id="email" name="email" type="email" required />

        <label for="password">Password</label>
        <input id="password" name="password" type="password" required />

        <button type="submit">Register</button>
      </form>
    </div>
  `));
});

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const student = await prisma.student.upsert({
      where: { email },
      update: { name, password },
      create: { name, email, password },
    });
    res.cookie('student_email', student.email, { httpOnly: true });
    res.redirect('/dashboard');
  } catch (err) {
    res.status(400).send(layout('Register', `<p class="error">Registration failed: ${err.message}</p>`));
  }
});

app.get('/login', (req, res) => {
  res.send(layout('Login', `
    <div class="card">
      <h1>Student Login</h1>
      <form method="POST" action="/login">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" required />

        <label for="password">Password</label>
        <input id="password" name="password" type="password" required />

        <button type="submit">Login</button>
      </form>
    </div>
  `));
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const student = await prisma.student.findUnique({ where: { email } });
  if (!student || student.password !== password) {
    return res.status(401).send(layout('Login', `
      <div class="card">
        <h1>Student Login</h1>
        <p class="error">Invalid email or password</p>
        <form method="POST" action="/login">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" required />

          <label for="password">Password</label>
          <input id="password" name="password" type="password" required />

          <button type="submit">Login</button>
        </form>
      </div>
    `));
  }
  res.cookie('student_email', student.email, { httpOnly: true });
  res.redirect('/dashboard');
});

app.post('/logout', (req, res) => {
  res.clearCookie('student_email');
  res.redirect('/login');
});

// 2. Dashboard & Course Enrollment Routes
app.get('/dashboard', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: student.id },
    include: { course: true },
  });

  const courseList = enrollments.length
    ? enrollments.map((e) => `<li>${e.course.title} (${e.course.examType})</li>`).join('')
    : '<li>No courses enrolled yet.</li>';

  res.send(layout('Dashboard', `
    <div class="card">
      <h1>Welcome, ${student.name}</h1>
      <h2>My Courses</h2>
      <ul>${courseList}</ul>
    </div>
  `, true));
});

app.get('/courses', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  await seedCourses();
  const courses = await prisma.course.findMany();
  const message = req.query.enrolled ? `<p class="success">Enrolled successfully!</p>` : '';

  const cards = courses.map((c) => `
    <div class="card">
      <h3>${c.title}</h3>
      <p>Exam Category: ${c.examType} | Fee: ₹${c.fee}</p>
      <form method="POST" action="/courses/enroll">
        <input type="hidden" name="courseId" value="${c.id}" />
        <button type="submit">Enroll Now</button>
      </form>
    </div>
  `).join('');

  res.send(layout('Courses', `
    <h1>Available Courses</h1>
    ${message}
    ${cards}
  `, true));
});

app.post('/courses/enroll', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  const courseId = Number(req.body.courseId);
  await prisma.enrollment.upsert({
    where: { studentId_courseId: { studentId: student.id, courseId } },
    update: {},
    create: { studentId: student.id, courseId },
  });

  res.redirect('/courses?enrolled=1');
});

// 3. Online Mock Examination & Results Routes
app.get('/mock-tests', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  res.send(layout('Mock Tests', `
    <h1>Available Mock Tests</h1>
    <div class="card">
      <h3>All-India General Studies Mock Test #1</h3>
      <p>Duration: 30 Mins | Total Marks: 100</p>
      <form method="GET" action="/mock-tests/attempt">
        <button type="submit">Start Test</button>
      </form>
    </div>
  `, true));
});

app.get('/mock-tests/attempt', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  res.send(layout('Attempt Mock Test', `
    <div class="card">
      <h1>All-India General Studies Mock Test #1</h1>
      <form method="POST" action="/mock-tests/submit">
        <p><strong>Q1. Which article of the Indian Constitution deals with the Right to Equality?</strong></p>
        <label><input type="radio" name="q1" value="14" required /> Article 14</label>
        <label><input type="radio" name="q1" value="21" /> Article 21</label>
        <label><input type="radio" name="q1" value="32" /> Article 32</label>
        <button type="submit">Submit Test</button>
      </form>
    </div>
  `, true));
});

app.post('/mock-tests/submit', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  const score = req.body.q1 === '14' ? 100 : 0;
  await prisma.testAttempt.create({
    data: {
      studentId: student.id,
      testName: 'All-India General Studies Mock Test #1',
      score,
    },
  });

  res.send(layout('Test Result', `
    <div class="card">
      <h1>Examination Result</h1>
      <p class="success">Your Score: ${score} / 100</p>
      <a href="/results">View All Results</a>
    </div>
  `, true));
});

app.get('/results', async (req, res) => {
  const student = await getCurrentStudent(req);
  if (!student) return res.redirect('/login');

  const attempts = await prisma.testAttempt.findMany({
    where: { studentId: student.id },
    orderBy: { submittedAt: 'desc' },
  });

  const rows = attempts.length
    ? attempts.map((a) => `<li>${a.testName} — Score: ${a.score} / 100</li>`).join('')
    : '<li>No examination results yet.</li>';

  res.send(layout('Results', `
    <div class="card">
      <h1>Examination Results & Score History</h1>
      <ul>${rows}</ul>
    </div>
  `, true));
});

seedCourses()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Coaching Institute server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });