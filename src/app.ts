import express, { Application, Request, Response } from "express";
import productRoutes from "./modules/products/product.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app: Application = express();
// Middleware
app.use(express.json());

// 1. Global middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// app.use((req, res, next) => {
//   console.log(`[REQUEST] ${req.method} ${req.originalUrl}`);
//   next();
// });

// 2. Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "E-commerce API is running",
  });
});

// 3. API routes
app.use("/api/products", productRoutes);

// 4. Handle unknown routes
app.use((req, res, next) => {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`,
  ) as Error & { statusCode: number };

  error.statusCode = 404;

  next(error);
});

// 5. Centralized error middleware (must be last)
app.use(errorMiddleware);

export default app;