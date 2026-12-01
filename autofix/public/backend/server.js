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

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/images", express.static(path.join(__dirname, "..", "images")));

app.get("/", (req, res) => {
  res.json({ message: "AutoFix backend is running." });
});

app.use("/api/auth", authRoutes);
console.log("✓ Auth routes mounted at /api/auth");

app.use("/api", carRoutes);
console.log("✓ Car routes mounted at /api");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
