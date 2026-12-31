const express = require('express');
const client = require('prom-client');
const mysql = require('mysql2/promise');
const awsSsl = require('aws-ssl-profiles'); // RDS certificates

const app = express();
app.use(express.json());

// Prometheus metrics
client.collectDefaultMetrics();
const requests = new client.Counter({
  name: 'student_http_requests_total',
  help: 'API requests',
  labelNames: ['method', 'status'],
});
app.use('/api', (req, res, next) => {
  res.on('finish', () => requests.inc({ method: req.method, status: res.statusCode }));
  next();
});
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: awsSsl,
});

const wrap = fn => (req, res, next) => fn(req, res).catch(next);

app.get('/health', (req, res) => res.send('ok'));
app.get('/api/students', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT id, name, course FROM students ORDER BY id');
  res.json(rows);
}));
app.post('/api/students', wrap(async (req, res) => {
  const { name, course } = req.body || {};
  if (!name || !course) return res.status(400).json({ error: 'name and course are required' });
  const [r] = await db.execute('INSERT INTO students (name, course) VALUES (?, ?)', [String(name), String(course)]);
  res.status(201).json({ id: r.insertId, name, course });
}));
app.delete('/api/students/:id', wrap(async (req, res) => {
  await db.execute('DELETE FROM students WHERE id = ?', [req.params.id]);
  res.status(204).end();
}));

async function start() {
  await db.query(`CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL)`);
  app.listen(3000, () => console.log('student-service on 3000'));
}
start().catch(err => { console.error('Database error:', err.message); process.exit(1); });
