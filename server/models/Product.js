import mongoose from "mongoose";

export const PRODUCT_CATEGORIES = [
  "Kurtis",
  "Maxi Dresses",
  "Peplum Tops",
  "Crop Tops",
];

const productSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    category: {
      type: String,
      required: true,
      enum: PRODUCT_CATEGORIES,
      index: true,
    },
    originalPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    sizes: {
      type: [String],
      default: ["S", "M", "L", "XL"],
    },
    colors: {
      type: [String],
      default: [],
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    image: { type: String, required: true, trim: true },
    gallery: { type: [String], default: [] },
    description: { type: String, default: "", trim: true, maxlength: 2000 },
    details: { type: String, default: "", trim: true, maxlength: 1000 },
    material: { type: String, default: "", trim: true, maxlength: 300 },
    washCare: { type: String, default: "", trim: true, maxlength: 500 },
    color: { type: String, default: "", trim: true, maxlength: 80 },
    badge: { type: String, default: "", trim: true, maxlength: 40 },
    featured: { type: Boolean, default: false },
    isNew: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, suppressReservedKeysWarning: true },
);

export const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
