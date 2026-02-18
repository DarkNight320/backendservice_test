/**
 * Project Management API - Entry point.
 * Express app with routes and error handling.
 */

const express = require('express');
const projectsRouter = require('./routes/projects');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/projects', projectsRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Project Management API listening on http://localhost:${PORT}`);
});

module.exports = app;
