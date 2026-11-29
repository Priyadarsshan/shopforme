import "dotenv/config";
import app from "./app.js";
import logger from "./config/logger.js";
import prisma from "./config/prisma.js";
import redis from "./config/redis.js";

const PORT = process.env.PORT || 5002;

const server = app.listen(PORT, () => {
  logger.info(`API server running on http://localhost:${PORT} [${process.env.NODE_ENV || "development"}]`);
});

process.on("unhandledRejection", (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

process.on("uncaughtException", (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

const shutdown = async () => {
  logger.info("Shutting down gracefully...");
  server.close(async () => {
    await prisma.$disconnect();
    redis.disconnect();
    logger.info("Shutdown complete.");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
