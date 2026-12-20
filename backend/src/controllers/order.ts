import { randomUUID } from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import Product from '../models/product';
import { IOrder } from '../types/order';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const order = req.body as IOrder;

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

    const hasUnavailableProduct = products.some(
      (product) => product.price === null || product.price === undefined,
    );

    if (hasUnavailableProduct) {
      next(new BadRequestError(
        'Один или несколько товаров недоступны для покупки',
      ));
      return;
    }

    const prices = new Map<string, number>(
      products.map((product) => [
        product._id.toString(),
        product.price ?? 0,
      ]),
    );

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

    res.status(200).send({
      id: randomUUID(),
      total,
    });
  } catch (error: unknown) {
    next(error);
  }
};

export default createOrder;
