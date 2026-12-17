import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../models/product';

export const getProducts = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const items = await Product.find({});

    res.send({
      items,
      total: items.length,
    });
  } catch (error: unknown) {
    console.error('Ошибка получения товаров:', error);

    res.status(500).send({
      message: 'Не удалось получить список товаров',
    });
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { title, image, category, description, price } = req.body;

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
      res.status(400).send({
        message: 'Переданы некорректные данные товара',
      });
      return;
    }

    if (
      error instanceof Error
      && 'code' in error
      && error.code === 11000
    ) {
      res.status(409).send({
        message: 'Товар с таким названием уже существует',
      });
      return;
    }

    console.error('Ошибка создания товара:', error);

    res.status(500).send({
      message: 'Не удалось создать товар',
    });
  }
};