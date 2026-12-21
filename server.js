const express = require('express');
const { users, documents, employees } = require('./data');

const app = express();
const PORT = 3000;

const loggingMiddleware = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
};

app.use(loggingMiddleware);
app.use(express.json());

const authMiddleware = (req, res, next) => {
  const login = req.headers['x-login'];
  const password = req.headers['x-password'];

  const user = users.find((u) => u.login === login && u.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Authentication failed. Please provide valid credentials.' });
  }

  req.user = user;
  next();
};

const adminOnlyMiddleware = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
  next();
};

app.get('/', (req, res) => {
  res.send('Secure API is running');
});

app.get('/documents', authMiddleware, (req, res) => {
  res.status(200).json(documents);
});

app.post('/documents', authMiddleware, (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content) {
    return res.status(400).json({ message: 'Bad Request. Fields title and content are required.' });
  }
  const newDocument = { id: Date.now(), title, content };
  documents.push(newDocument);
  res.status(201).json(newDocument);
});

app.delete('/documents/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const index = documents.findIndex((d) => d.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Document not found.' });
  }
  documents.splice(index, 1);
  res.status(204).send();
});

app.get('/employees', authMiddleware, adminOnlyMiddleware, (req, res) => {
  res.status(200).json(employees);
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});
