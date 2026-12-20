import { Request, Response, NextFunction } from 'express';
import { isCelebrateError } from 'celebrate';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import ConflictError from '../errors/conflict-error';

export default function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (isCelebrateError(error)) {
    res.status(400).send({
      message: 'Переданы некорректные данные запроса',
    });
    return;
  }

  if (
    error instanceof BadRequestError
    || error instanceof NotFoundError
    || error instanceof ConflictError
  ) {
    res.status(error.statusCode).send({
      message: error.message,
    });
    return;
  }

  res.status(500).send({
    message: 'На сервере произошла ошибка',
  });
}
