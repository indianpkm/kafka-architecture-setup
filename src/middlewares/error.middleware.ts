
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { ProductNotFoundError } from "../modules/products/product.service.js";
import { DatabaseError } from "../modules/products/product.repository.js";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  req,
  res,
  next,
) => {
  // Response already started
  if (res.headersSent) {
    next(error);
    return;
  }

  // ZOD VALIDATION ERROR
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.flatten(),
    });
    return;
  }

  // PRODUCT NOT FOUND
  if (error instanceof ProductNotFoundError) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
    return;
  }

  // DATABASE ERROR
  if (error instanceof DatabaseError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      code: error.code,
    });
    return;
  }

  // UNKNOWN / UNEXPECTED ERROR
  console.error("Unhandled application error:", error);

  const statusCode =
    typeof error.statusCode === "number" &&
    error.statusCode >= 400 &&
    error.statusCode < 500
      ? error.statusCode
      : 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : error.message || "Something went wrong",
  });
};
