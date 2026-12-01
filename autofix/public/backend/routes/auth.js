import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { insertLog } from "./cars.js";

const router = express.Router();

let cachedStaffTableName = null;

async function ensureAuthPasswordSchema(tableName) {
  const [columns] = await pool.query(
    `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = ?
    `,
    [tableName]
  );

  const hasPasswordColumn = columns.some(
    (column) => String(column.column_name).toLowerCase() === "password"
  );

  if (!hasPasswordColumn) {
    await pool.query(
      `ALTER TABLE ${tableName} ADD COLUMN password VARCHAR(255) NULL`
    );
  }
}

async function verifyAndMigratePassword({ tableName, idField, idValue, inputPassword, storedPassword }) {
  if (typeof storedPassword !== "string" || storedPassword.length === 0) {
    return false;
  }

  // Preferred path: bcrypt hashes.
  try {
    const isBcryptMatch = await bcrypt.compare(inputPassword, storedPassword);
    if (isBcryptMatch) return true;
  } catch {
    // Ignore malformed hash and try legacy fallback.
  }

  // Legacy compatibility: allow plain-text password once, then migrate to bcrypt.
  if (inputPassword === storedPassword) {
    const hashed = await bcrypt.hash(inputPassword, 10);
    await pool.query(
      `UPDATE ${tableName} SET password = ? WHERE ${idField} = ?`,
      [hashed, idValue]
    );
    return true;
  }

  return false;
}

async function resolveStaffTableName() {
  if (cachedStaffTableName) {
    return cachedStaffTableName;
  }

  const [tables] = await pool.query(
    `
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
        AND table_name IN ('maintenance_staff', 'staff')
      LIMIT 2
    `
  );

  const names = tables.map((table) => String(table.table_name).toLowerCase());

  if (names.includes('maintenance_staff')) {
    cachedStaffTableName = 'maintenance_staff';
    return cachedStaffTableName;
  }

  if (names.includes('staff')) {
    cachedStaffTableName = 'staff';
    return cachedStaffTableName;
  }

  throw new Error('No staff table found.');
}

router.post("/register", async (req, res) => {
  try {
    const { full_name, email, password, phone, address } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and password are required.",
      });
    }

    const [existing] = await pool.query(
      "SELECT customer_id FROM customer WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO customer (full_name, email, password, phone, address)
       VALUES (?, ?, ?, ?, ?)`,
      [full_name, email, hashedPassword, phone || null, address || null]
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      customer_id: result.insertId,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Email, password, and role are required.",
      });
    }

    const normalizedRole = String(role).trim().toLowerCase();
    const normalizedEmail = String(email).trim().toLowerCase();

    let tableName = "";
    let idField = "";

    if (normalizedRole === "customer") {
      tableName = "customer";
      idField = "customer_id";
    } else if (normalizedRole === "admin") {
      tableName = "admin";
      idField = "admin_id";
    } else if (normalizedRole === "staff") {
      tableName = await resolveStaffTableName();
      idField = "staff_id";
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid role.",
      });
    }

    await ensureAuthPasswordSchema(tableName);

    const [rows] = await pool.query(
      `SELECT * FROM ${tableName} WHERE email = ? LIMIT 1`,
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = rows[0];
    const passwordHash = user.password ?? user.password_hash ?? user.pass_hash;

    const isMatch = await verifyAndMigratePassword({
      tableName,
      idField,
      idValue: user[idField],
      inputPassword: password,
      storedPassword: passwordHash,
    });

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("Login error: JWT_SECRET is not configured.");
      return res.status(500).json({
        success: false,
        message: "Server error during login.",
      });
    }

    const token = jwt.sign(
      {
        id: user[idField],
        role: normalizedRole,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Log staff login
    if (normalizedRole === "staff") {
      await insertLog(user[idField], "Logged into the system");
    }

    return res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user[idField],
        full_name: user.full_name,
        email: user.email,
        role: normalizedRole,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
});

export default router;