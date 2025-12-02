import express from 'express';
import apiRouter from './routes';
const app = express();
const port = process.env.PORT || 3000;

// Use the API router for all API endpoints
app.use('/api', apiRouter);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
