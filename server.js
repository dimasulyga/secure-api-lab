const express = require('express');
const { documents, employees } = require('./data');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Secure API is running');
});

app.get('/documents', (req, res) => {
  res.status(200).json(documents);
});

app.post('/documents', (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content) {
    return res.status(400).json({ message: 'Поля title і content обовʼязкові' });
  }
  const newDocument = { id: Date.now(), title, content };
  documents.push(newDocument);
  res.status(201).json(newDocument);
});

app.delete('/documents/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = documents.findIndex((d) => d.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Документ не знайдено' });
  }
  documents.splice(index, 1);
  res.status(204).send();
});

app.get('/employees', (req, res) => {
  res.status(200).json(employees);
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});
