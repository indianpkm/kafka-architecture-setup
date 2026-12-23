
import { Router } from "express";

import { productController } from "./product.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  createProductSchema,
  updateProductSchema,
  productParamsSchema,
} from "./product.validation.js";

const router = Router();

// CREATE PRODUCT
router.post(
  "/",
  validate(createProductSchema),
  productController.createProduct,
);

// GET ALL PRODUCTS
router.get(
  "/",
  productController.getProducts,
);

// GET PRODUCT BY ID
router.get(
  "/:id",
  validate(productParamsSchema, "params"),
  productController.getProductById,
);

// UPDATE PRODUCT
router.patch(
  "/:id",
  validate(productParamsSchema, "params"),
  validate(updateProductSchema),
  productController.updateProduct,
);

// DELETE PRODUCT
router.delete(
  "/:id",
  validate(productParamsSchema, "params"),
  productController.deleteProduct,
);

export default router;
