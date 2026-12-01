import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import carRoutes from "./routes/cars.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

console.log("✓ Modules loaded");
console.log("carRoutes:", typeof carRoutes);
console.log("carRoutes.stack:", carRoutes.stack ? "exists" : "missing");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.length ? (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error("Not allowed by CORS"));
  } : true,
}));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/images", express.static(path.join(__dirname, "..", "images")));

app.use("/api/auth", authRoutes);
console.log("✓ Auth routes mounted at /api/auth");

app.use("/api", carRoutes);
console.log("✓ Car routes mounted at /api");

const distPath = path.resolve(__dirname, "..", "..", "dist");
app.use(express.static(distPath));
app.get("/", (req, res, next) => {
  res.sendFile(path.join(distPath, "index.html"), (error) => {
    if (error) next(error);
  });
});
app.get("/{*splat}", (req, res, next) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/") || req.path.startsWith("/images/")) {
    return res.status(404).json({ message: "Not found" });
  }
  res.sendFile(path.join(distPath, "index.html"), (error) => {
    if (error) res.status(404).json({ message: "Frontend build not found. Run npm run build." });
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
