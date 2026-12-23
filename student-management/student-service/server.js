const express = require('express');
const app = express();
app.use(express.json());

let students = [{ id: 1, name: 'Asha Patil', course: 'DevOps' }];
let nextId = 2;

app.get('/health', (req, res) => res.send('ok'));
app.get('/api/students', (req, res) => res.json(students));
app.post('/api/students', (req, res) => {
  const { name, course } = req.body || {};
  if (!name || !course) return res.status(400).json({ error: 'name and course are required' });
  const student = { id: nextId++, name: String(name), course: String(course) };
  students.push(student);
  res.status(201).json(student);
});
app.delete('/api/students/:id', (req, res) => {
  students = students.filter(s => s.id !== Number(req.params.id));
  res.status(204).end();
});

app.listen(3000, () => console.log('student-service on 3000'));
