import { randomUUID } from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import Product from '../models/product';
import { isValidOrder } from '../utils/validate-order';
import BadRequestError from '../errors/bad-request-error';

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const order: unknown = req.body;

  if (!isValidOrder(order)) {
    next(new BadRequestError('Переданы некорректные данные заказа'));
    return;
  }

  try {
    const itemIds = order.items.map((id) => id.toLowerCase());
    const uniqueIds = [...new Set(itemIds)];

    const products = await Product.find({
      _id: { $in: uniqueIds },
    });

    if (products.length !== uniqueIds.length) {
      next(new BadRequestError('Один или несколько товаров не найдены'));
      return;
    }

    const prices = new Map<string, number>();

    for (const product of products) {
      if (product.price === null || product.price === undefined) {
        next(new BadRequestError(
          'Один или несколько товаров недоступны для покупки',
        ));
        return;
      }

      prices.set(product._id.toString(), product.price);
    }

    const total = itemIds.reduce(
      (sum, id) => sum + (prices.get(id) ?? 0),
      0,
    );

    if (total !== order.total) {
      next(new BadRequestError(
        'Сумма заказа не совпадает со стоимостью товаров',
      ));
      return;
    }

    res.status(201).send({
      id: randomUUID(),
      total,
    });
  } catch (error: unknown) {
    next(error);
  }
};