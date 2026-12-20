import mongoose, { Schema } from 'mongoose';

export interface IProduct {
  title: string;
  image: {
    fileName: string;
    originalName: string;
  };
  category: string;
  description?: string;
  price: number | null;
}

const imageSchema = new Schema(
  {
    fileName: {
      type: String,
      required: [true, 'Поле "image.fileName" должно быть заполнено'],
    },
    originalName: {
      type: String,
      required: [true, 'Поле "image.originalName" должно быть заполнено'],
    },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      required: [true, 'Поле "title" должно быть заполнено'],
      unique: true,
      minlength: [2, 'Минимальная длина поля "title" - 2 символа'],
      maxlength: [30, 'Максимальная длина поля "title" - 30 символов'],
    },
    image: {
      type: imageSchema,
      required: [true, 'Поле "image" должно быть заполнено'],
    },
    category: {
      type: String,
      required: [true, 'Поле "category" должно быть заполнено'],
    },
    description: {
      type: String,
    },
    price: {
      type: Number,
      default: null,
    },
  },
  { versionKey: false },
);

export default mongoose.model<IProduct>('product', productSchema);
