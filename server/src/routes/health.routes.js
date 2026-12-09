import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;

  const health = {
    success: dbConnected,
    message: dbConnected
      ? "Restaurant OS API is healthy"
      : "Database connection unavailable",
    service: "restaurant-os-backend",
    database: {
      connected: dbConnected,
      name: mongoose.connection.name || null,
    },
    timestamp: new Date().toISOString(),
  };

  return res.status(dbConnected ? 200 : 503).json(health);
});

export default router;
