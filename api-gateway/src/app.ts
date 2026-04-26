import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import logger from "./config/logger";
import { apiRateLimiter } from "./middleware/rate-limiter.middleware";
import { proxyServices } from "./config/service";
dotenv.config();

const app = express();
app.use(cors());
app.use(helmet());
app.use(apiRateLimiter);

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

app.use("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

proxyServices(app);
// Error handler middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Error processing request: ${err.message}`);
  res.status(500).json({ error: "Internal Server Error" });
});

// Start the server
const startServer = () => {
  try {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      logger.info(`Server is running on port ${port}`);
    });
  } catch (error: any) {
    logger.error(`Error starting server: ${error}`);
    process.exit(1);
  }
};
startServer();
