import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import { PORT, ORIGIN_ALLOW, DB_ADDRESS } from './config';
import productRouter from './routes/product';
import orderRouter from './routes/order';
import NotFoundError from './errors/not-found-error';
import errorHandler from './middlewares/error-handler';
import { requestLogger, errorLogger } from './middlewares/logger';

const app = express();

app.use(requestLogger);

app.use(cors({ origin: ORIGIN_ALLOW }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/product', productRouter);
app.use('/order', orderRouter);

app.get('/', (_req, res) => {
  res.json({ message: 'Сервер работает, автоперезапуск настроен' });
});

app.use((_req, _res, next) => {
  next(new NotFoundError('Маршрут не найден'));
});

app.use(errorLogger);
app.use(errorHandler);

mongoose.connect(DB_ADDRESS)
  .then(() => {
    console.log('Подключение к MongoDB установлено');

    app.listen(PORT, () => {
      console.log(`Сервер запущен на http://localhost:${PORT}`);
    });
  })
  .catch((error: unknown) => {
    console.error('Ошибка подключения к MongoDB:', error);
    process.exitCode = 1;
  });
