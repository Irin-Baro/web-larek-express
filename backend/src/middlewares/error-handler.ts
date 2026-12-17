import { Request, Response, NextFunction } from 'express';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import ConflictError from '../errors/conflict-error';

export default function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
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