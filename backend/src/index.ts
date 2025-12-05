import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import apiRouter from './routes';

const app = express();
const port = process.env.PORT || 3000;

//cors shit
app.use(cors({
  origin: true, // Reflect request origin to allow all
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

import path from 'path';

// Serve static images
app.use('/images', express.static(path.join(__dirname, '../../book_images')));

app.use('/', apiRouter);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
