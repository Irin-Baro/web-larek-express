import validator from 'validator';
import { IOrder } from '../types/order';

export const isValidOrder = (data: unknown): data is IOrder => {
  if (
    typeof data !== 'object'
    || data === null
    || Array.isArray(data)
  ) {
    return false;
  }

  const order = data as Record<string, unknown>;

  return (
    (order.payment === 'card' || order.payment === 'online')
    && typeof order.email === 'string'
    && validator.isEmail(order.email)
    && typeof order.phone === 'string'
    && order.phone.trim().length > 0
    && typeof order.address === 'string'
    && order.address.trim().length > 0
    && typeof order.total === 'number'
    && Number.isFinite(order.total)
    && Array.isArray(order.items)
    && order.items.length > 0
    && order.items.every(
      (item: unknown) => typeof item === 'string'
        && /^[a-fA-F0-9]{24}$/.test(item),
    )
  );
};