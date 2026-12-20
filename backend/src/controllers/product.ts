import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';

const getProducts = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const items = await Product.find({});

    res.send({
      items,
      total: items.length,
    });
  } catch (error: unknown) {
    next(error);
  }
};

const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;

    const product = await Product.create({
      title,
      image,
      category,
      description,
      price,
    });

    res.status(201).send(product);
  } catch (error: unknown) {
    if (error instanceof mongoose.Error.ValidationError) {
      next(new BadRequestError('Переданы некорректные данные товара'));
      return;
    }

    if (
      error instanceof Error
      && 'code' in error
      && error.code === 11000
    ) {
      next(new ConflictError('Товар с таким названием уже существует'));
      return;
    }

    next(error);
  }
};

export { getProducts, createProduct };
