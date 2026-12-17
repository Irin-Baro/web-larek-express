import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import Product from '../models/product';
import { isValidOrder } from '../utils/validate-order';

export const createOrder = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const order: unknown = req.body;

  if (!isValidOrder(order)) {
    res.status(400).send({
      message: 'Переданы некорректные данные заказа',
    });
    return;
  }

  try {
    const itemIds = order.items.map((id) => id.toLowerCase());
    const uniqueIds = [...new Set(itemIds)];

    const products = await Product.find({
      _id: { $in: uniqueIds },
    });

    if (products.length !== uniqueIds.length) {
      res.status(400).send({
        message: 'Один или несколько товаров не найдены',
      });
      return;
    }

    const prices = new Map<string, number>();

    for (const product of products) {
      if (product.price === null || product.price === undefined) {
        res.status(400).send({
          message: 'Один или несколько товаров недоступны для покупки',
        });
        return;
      }

      prices.set(product._id.toString(), product.price);
    }

    const total = itemIds.reduce(
      (sum, id) => sum + (prices.get(id) ?? 0),
      0,
    );

    if (total !== order.total) {
      res.status(400).send({
        message: 'Сумма заказа не совпадает со стоимостью товаров',
      });
      return;
    }

    res.status(201).send({
      id: randomUUID(),
      total,
    });
  } catch (error: unknown) {
    console.error('Ошибка оформления заказа:', error);

    res.status(500).send({
      message: 'Не удалось оформить заказ',
    });
  }
};