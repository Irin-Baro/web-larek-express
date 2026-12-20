import { celebrate, Joi, Segments } from 'celebrate';

const validateOrder = celebrate({
  [Segments.BODY]: Joi.object({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email({ tlds: { allow: false } }).required(),
    phone: Joi.string().pattern(/\S/).required(),
    address: Joi.string().pattern(/\S/).required(),
    total: Joi.number().strict().required(),
    items: Joi.array()
      .items(
        Joi.string().pattern(/^[a-fA-F0-9]{24}$/).required(),
      )
      .min(1)
      .required(),
  }).required(),
});

export default validateOrder;
