import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import pool from "../db.js";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const insuranceUploadDir = path.join(__dirname, "..", "uploads", "insurance-documents");
const serviceUploadDir = path.join(__dirname, "..", "uploads", "service-vehicles");
const carUploadDir = path.join(__dirname, "..", "uploads", "cars");

fs.mkdirSync(insuranceUploadDir, { recursive: true });
fs.mkdirSync(serviceUploadDir,   { recursive: true });
fs.mkdirSync(carUploadDir,       { recursive: true });

const insuranceUpload = multer({
  dest: insuranceUploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
});

const serviceUpload = multer({
  dest: serviceUploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

const carUpload = multer({
  dest: carUploadDir,
  limits: { fileSize: 8 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed."));
    }
    cb(null, true);
  },
});

let cachedPaymentTableName = null;
let cachedStaffTableName = null;

function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function normalizeInsuranceTypeLabel(value) {
  const normalized = String(value || "").trim().toLowerCase();

  if (normalized === "basic") {
    return "basic";
  }

  if (normalized === "standard") {
    return "standard";
  }

  if (normalized === "premium") {
    return "premium";
  }

  return normalized;
}

async function resolvePaymentTableName() {
  if (cachedPaymentTableName) {
    return cachedPaymentTableName;
  }

  const [tables] = await pool.query(
    `
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
        AND table_name IN ('cutomer_paymetn_info', 'customer_payment_info')
      LIMIT 2
    `
  );

  const tableNames = tables.map((table) => table.table_name);

  if (tableNames.includes("cutomer_paymetn_info")) {
    cachedPaymentTableName = "cutomer_paymetn_info";
    return cachedPaymentTableName;
  }

  if (tableNames.includes("customer_payment_info")) {
    cachedPaymentTableName = "customer_payment_info";
    return cachedPaymentTableName;
  }

  throw new Error("No payment info table found.");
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
        AND table_name IN ('staff', 'maintenance_staff')
      LIMIT 2
    `
  );

  const tableNames = tables.map((table) => table.table_name);

  if (tableNames.includes('staff')) {
    cachedStaffTableName = 'staff';
    return cachedStaffTableName;
  }

  if (tableNames.includes('maintenance_staff')) {
    cachedStaffTableName = 'maintenance_staff';
    return cachedStaffTableName;
  }

  throw new Error('No staff table found.');
}

async function ensureServiceBookingSchema(connection) {
  const [columns] = await connection.query(
    `
      SELECT column_name, is_nullable
      FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = 'service_booking'
    `
  );

  const hasColumn = (name) =>
    columns.some((column) => String(column.column_name).toLowerCase() === name.toLowerCase());
  const carColumn = columns.find(
    (column) => String(column.column_name).toLowerCase() === "car_id"
  );
  const alterStatements = [];

  if (carColumn && String(carColumn.is_nullable || "NO").toUpperCase() !== "YES") {
    alterStatements.push("MODIFY COLUMN car_id INT NULL");
  }

  if (!hasColumn("vehicle_type")) {
    alterStatements.push("ADD COLUMN vehicle_type VARCHAR(50) NULL AFTER notes");
  }

  if (!hasColumn("service_type")) {
    alterStatements.push("ADD COLUMN service_type VARCHAR(100) NULL AFTER vehicle_type");
  }

  if (!hasColumn("external_brand")) {
    alterStatements.push("ADD COLUMN external_brand VARCHAR(100) NULL AFTER service_type");
  }

  if (!hasColumn("external_model")) {
    alterStatements.push("ADD COLUMN external_model VARCHAR(100) NULL AFTER external_brand");
  }

  if (!hasColumn("external_year")) {
    alterStatements.push("ADD COLUMN external_year INT NULL AFTER external_model");
  }

  if (!hasColumn("external_color")) {
    alterStatements.push("ADD COLUMN external_color VARCHAR(100) NULL AFTER external_year");
  }

  if (!hasColumn("plate_number")) {
    alterStatements.push("ADD COLUMN plate_number VARCHAR(50) NULL AFTER external_color");
  }

  if (!hasColumn("external_car_image_path")) {
    alterStatements.push(
      "ADD COLUMN external_car_image_path VARCHAR(255) NULL AFTER plate_number"
    );
  }

  if (alterStatements.length > 0) {
    await connection.query(`ALTER TABLE service_booking ${alterStatements.join(", ")}`);
  }
}

async function ensureServiceSchema(connection) {
  const [columns] = await connection.query(
    `
      SELECT column_name, is_nullable
      FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = 'service'
    `
  );

  const getColumn = (name) =>
    columns.find((column) => String(column.column_name).toLowerCase() === name.toLowerCase()) || null;
  const alterStatements = [];
  const staffColumn = getColumn("staff_id");
  const carColumn = getColumn("car_id");

  if (staffColumn && String(staffColumn.is_nullable || "NO").toUpperCase() !== "YES") {
    alterStatements.push("MODIFY COLUMN staff_id INT NULL");
  }

  if (carColumn && String(carColumn.is_nullable || "NO").toUpperCase() !== "YES") {
    alterStatements.push("MODIFY COLUMN car_id INT NULL");
  }

  if (alterStatements.length > 0) {
    await connection.query(`ALTER TABLE service ${alterStatements.join(", ")}`);
  }
}

async function ensureCarAvailabilitySchema(connection) {
  const [columns] = await connection.query(
    `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = 'car'
    `
  );

  const hasAvailabilityStatus = columns.some(
    (column) => String(column.column_name).toLowerCase() === "availability_status"
  );

  if (!hasAvailabilityStatus) {
    await connection.query(
      `
        ALTER TABLE car
        ADD COLUMN availability_status ENUM('available','rented','sold','reserved')
        NOT NULL
        DEFAULT 'available'
      `
    );
  }

  await connection.query(
    `
      UPDATE car
      SET availability_status = 'available'
      WHERE availability_status IS NULL OR availability_status = ''
    `
  );
}

async function ensureRentalBookingStatusSchema(connection) {
  const [columns] = await connection.query(
    `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = 'rental_booking'
    `
  );

  const hasBookingStatus = columns.some(
    (column) => String(column.column_name).toLowerCase() === "booking_status"
  );

  if (!hasBookingStatus) {
    await connection.query(
      `
        ALTER TABLE rental_booking
        ADD COLUMN booking_status VARCHAR(30)
        NOT NULL
        DEFAULT 'pending'
      `
    );
  }

  await connection.query(
    `
      UPDATE rental_booking
      SET booking_status = 'pending'
      WHERE booking_status IS NULL OR booking_status = ''
    `
  );
}

async function attachInsuranceDocuments(requests) {
  if (!Array.isArray(requests) || requests.length === 0) {
    return;
  }

  const requestIds = requests.map((request) => request.request_id).filter(Boolean);

  if (requestIds.length === 0) {
    return;
  }

  const placeholders = requestIds.map(() => "?").join(", ");
  const [documents] = await pool.query(
    `
      SELECT
        ird.request_id,
        d.document_id,
        d.doc_type,
        d.upload_date,
        d.file_path
      FROM insurance_request_document ird
      JOIN document d ON d.document_id = ird.document_id
      WHERE ird.request_id IN (${placeholders})
      ORDER BY d.document_id ASC
    `,
    requestIds
  );

  const docsByRequestId = new Map();

  for (const document of documents) {
    if (!docsByRequestId.has(document.request_id)) {
      docsByRequestId.set(document.request_id, []);
    }

    docsByRequestId.get(document.request_id).push(document);
  }

  for (const request of requests) {
    request.documents = docsByRequestId.get(request.request_id) || [];
  }
}

router.get("/insurances", async (req, res) => {
  try {
    const [plans] = await pool.query(
      `
        SELECT insurance_id, insurance_type, coverage_details, insurance_price, duration
        FROM insurance
        ORDER BY insurance_id ASC
      `
    );

    return res.json({
      success: true,
      plans,
    });
  } catch (error) {
    console.error("Get insurance plans error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching insurance plans.",
    });
  }
});

router.post("/service-booking", serviceUpload.single("car_image"), async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customer_id,
      car_id,
      vehicle_type,
      service_type,
      external_brand,
      external_model,
      external_year,
      external_color,
      plate_number,
      booking_date,
      booking_time,
      notes,
    } = req.body || {};
    const uploadedCarImage = req.file || null;
    const normalizedVehicleType = String(vehicle_type || "autofix").trim().toLowerCase();
    const isExternalVehicle = normalizedVehicleType === "external";

    if (!customer_id || !booking_date || !booking_time) {
      return res.status(400).json({
        success: false,
        message: "customer_id, booking_date, and booking_time are required.",
      });
    }

    if (normalizedVehicleType !== "autofix" && normalizedVehicleType !== "external") {
      return res.status(400).json({
        success: false,
        message: "vehicle_type must be either 'autofix' or 'external'.",
      });
    }

    const parsedDate = parseDateOnly(booking_date);

    if (!parsedDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid booking_date in YYYY-MM-DD format.",
      });
    }

    const timeMatch = String(booking_time)
      .trim()
      .match(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/);

    if (!timeMatch) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid booking_time in HH:MM format.",
      });
    }

    const normalizedTime = timeMatch[3]
      ? `${timeMatch[1]}:${timeMatch[2]}${timeMatch[3]}`
      : `${timeMatch[1]}:${timeMatch[2]}:00`;

    const normalizedServiceType = String(service_type || "").trim() || null;
    const normalizedExternalBrand = String(external_brand || "").trim() || null;
    const normalizedExternalModel = String(external_model || "").trim() || null;
    const normalizedExternalColor = String(external_color || "").trim() || null;
    const normalizedPlateNumber = String(plate_number || "").trim() || null;
    const normalizedExternalYear = Number.parseInt(external_year, 10);
    const hasExternalYear = Number.isInteger(normalizedExternalYear);

    if (isExternalVehicle) {
      if (
        !normalizedExternalBrand ||
        !normalizedExternalModel ||
        !hasExternalYear ||
        !normalizedExternalColor ||
        !normalizedPlateNumber ||
        !uploadedCarImage
      ) {
        return res.status(400).json({
          success: false,
          message: "For external vehicles, brand, model, year, color, plate_number, and car_image are required.",
        });
      }

      if (normalizedExternalYear < 1950 || normalizedExternalYear > 2100) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid external_year.",
        });
      }
    } else if (!car_id) {
      return res.status(400).json({
        success: false,
        message: "car_id is required for AutoFix Car bookings.",
      });
    }

    const [customerRows] = await connection.query(
      "SELECT customer_id FROM customer WHERE customer_id = ? LIMIT 1",
      [customer_id]
    );

    if (customerRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    await connection.beginTransaction();
    await ensureServiceBookingSchema(connection);
    await ensureServiceSchema(connection);

    if (!isExternalVehicle) {
      const [carRows] = await connection.query(
        "SELECT car_id FROM car WHERE car_id = ? LIMIT 1",
        [car_id]
      );

      if (carRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Car not found.",
        });
      }
    }

    const [serviceBookingColumns] = await connection.query(
      `
        SELECT column_name, is_nullable
        FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'service_booking'
      `
    );

    const hasColumn = (name) =>
      serviceBookingColumns.some((column) => String(column.column_name).toLowerCase() === name.toLowerCase());
    const getColumn = (name) =>
      serviceBookingColumns.find((column) => String(column.column_name).toLowerCase() === name.toLowerCase()) || null;

    const carColumn = getColumn("car_id");

    if (isExternalVehicle && carColumn && String(carColumn.is_nullable || "NO").toUpperCase() !== "YES") {
      return res.status(400).json({
        success: false,
        message: "External vehicle bookings require service_booking.car_id to allow NULL.",
      });
    }

    const carImagePath = uploadedCarImage
      ? `/uploads/service-vehicles/${path.basename(uploadedCarImage.path)}`
      : null;

    const metadataNotes = [];
    const normalizedNotes = String(notes || "").trim();

    if (normalizedServiceType && !hasColumn("service_type")) {
      metadataNotes.push(`Service Type: ${normalizedServiceType}`);
    }

    if (!hasColumn("vehicle_type")) {
      metadataNotes.push(`Vehicle Type: ${normalizedVehicleType}`);
    }

    if (isExternalVehicle) {
      if (!hasColumn("external_brand")) {
        metadataNotes.push(`External Brand: ${normalizedExternalBrand}`);
      }

      if (!hasColumn("external_model")) {
        metadataNotes.push(`External Model: ${normalizedExternalModel}`);
      }

      if (!hasColumn("external_year")) {
        metadataNotes.push(`External Year: ${normalizedExternalYear}`);
      }

      if (!hasColumn("external_color")) {
        metadataNotes.push(`External Color: ${normalizedExternalColor}`);
      }

      if (!hasColumn("plate_number")) {
        metadataNotes.push(`Plate Number: ${normalizedPlateNumber}`);
      }

      if (
        carImagePath &&
        !hasColumn("car_image") &&
        !hasColumn("car_image_path") &&
        !hasColumn("external_car_image") &&
        !hasColumn("external_car_image_path")
      ) {
        metadataNotes.push(`Car Image: ${carImagePath}`);
      }
    }

    const combinedNotes = [normalizedNotes, ...metadataNotes].filter(Boolean).join("\n") || null;

    const insertColumns = [];
    const insertValues = [];

    const addInsertField = (columnName, value) => {
      if (!hasColumn(columnName)) {
        return;
      }

      insertColumns.push(columnName);
      insertValues.push(value);
    };

    addInsertField("customer_id", Number(customer_id));
    addInsertField("car_id", isExternalVehicle ? null : Number(car_id));
    addInsertField("booking_date", booking_date);
    addInsertField("booking_time", normalizedTime);
    addInsertField("booking_status", "pending");
    addInsertField("notes", combinedNotes);
    addInsertField("vehicle_type", normalizedVehicleType);
    addInsertField("service_type", normalizedServiceType);

    if (isExternalVehicle) {
      addInsertField("external_brand", normalizedExternalBrand);
      addInsertField("external_model", normalizedExternalModel);
      addInsertField("external_year", normalizedExternalYear);
      addInsertField("external_color", normalizedExternalColor);
      addInsertField("plate_number", normalizedPlateNumber);

      if (hasColumn("car_image")) {
        addInsertField("car_image", carImagePath);
      } else if (hasColumn("car_image_path")) {
        addInsertField("car_image_path", carImagePath);
      } else if (hasColumn("external_car_image")) {
        addInsertField("external_car_image", carImagePath);
      } else if (hasColumn("external_car_image_path")) {
        addInsertField("external_car_image_path", carImagePath);
      }
    }

    if (insertColumns.length === 0) {
      return res.status(500).json({
        success: false,
        message: "No compatible columns found in service_booking table.",
      });
    }

    const placeholders = insertColumns.map(() => "?").join(", ");
    const columnNames = insertColumns.join(", ");

    const [insertResult] = await connection.query(
      `
        INSERT INTO service_booking (${columnNames})
        VALUES (${placeholders})
      `,
      insertValues
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Service booking submitted successfully",
      booking_id: insertResult.insertId,
      booking_status: "pending",
    });
  } catch (error) {
    try {
      await connection.rollback();
    } catch {
      // Ignore rollback errors after a failed write.
    }

    console.error("Create service booking error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating service booking.",
    });
  } finally {
    connection.release();
  }
});

// ── GET /customers/:customerId/service-bookings ───────────────────────────────
router.get("/customers/:customerId/service-bookings", async (req, res) => {
  try {
    const { customerId } = req.params;
    const [bookings] = await pool.query(
      `SELECT sb.booking_id, sb.car_id, sb.booking_date, sb.booking_time,
              sb.booking_status, sb.notes, sb.vehicle_type, sb.service_type,
              sb.external_brand, sb.external_model, sb.external_year,
              sb.external_color, sb.plate_number, sb.external_car_image_path,
              sb.staff_id, sb.customer_notification, sb.customer_notified_at,
              b.brand_name, c.model, c.year AS car_year, col.color_name
       FROM service_booking sb
       LEFT JOIN car c   ON c.car_id    = sb.car_id
       LEFT JOIN brand b ON b.brand_id  = c.brand_id
       LEFT JOIN color col ON col.color_id = c.color_id
       WHERE sb.customer_id = ?
       ORDER BY sb.booking_id DESC`,
      [customerId]
    );
    return res.json({ success: true, bookings });
  } catch (error) {
    console.error("GET /customers/:customerId/service-bookings error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
});

// ── DELETE /service-bookings/:id (pending only) ───────────────────────────────
router.delete("/service-bookings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [[booking]] = await pool.query(
      `SELECT booking_id, booking_status FROM service_booking WHERE booking_id = ? LIMIT 1`,
      [id]
    );
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
    if (booking.booking_status !== "pending")
      return res.status(400).json({ success: false, message: "Only pending bookings can be deleted." });
    await pool.query(`DELETE FROM service WHERE booking_id = ?`, [id]);
    await pool.query(`DELETE FROM service_booking WHERE booking_id = ?`, [id]);
    return res.json({ success: true });
  } catch (error) {
    console.error("DELETE /service-bookings/:id error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
});

// ── PUT /service-bookings/:id (pending only) ──────────────────────────────────
router.put("/service-bookings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { service_type, booking_date, booking_time, notes } = req.body || {};
    const [[booking]] = await pool.query(
      `SELECT booking_id, booking_status FROM service_booking WHERE booking_id = ? LIMIT 1`,
      [id]
    );
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
    if (booking.booking_status !== "pending")
      return res.status(400).json({ success: false, message: "Only pending bookings can be edited." });
    await pool.query(
      `UPDATE service_booking SET service_type = ?, booking_date = ?, booking_time = ?, notes = ? WHERE booking_id = ?`,
      [service_type || null, booking_date || null, booking_time || null, notes || null, id]
    );
    return res.json({ success: true });
  } catch (error) {
    console.error("PUT /service-bookings/:id error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
});

router.get("/staff/:staffId/services", async (req, res) => {
  try {
    const { staffId } = req.params;
    const staffTableName = await resolveStaffTableName();

    const [services] = await pool.query(
      `
        SELECT
          s.service_id,
          s.staff_id,
          s.car_id,
          s.booking_id,
          s.service_type,
          s.service_date,
          s.status,
          sb.booking_time,
          sb.booking_status,
          sb.vehicle_type,
          sb.notes,
          sb.external_brand,
          sb.external_model,
          sb.external_year,
          sb.external_color,
          sb.plate_number,
          c.customer_id,
          c.full_name AS customer_name,
          c.email AS customer_email,
          car.model,
          car.year,
          car.image,
          car.transmission,
          car.fuel_type,
          b.brand_name,
          col.color_name,
          sp.specialization_name
        FROM service s
        LEFT JOIN service_booking sb ON s.booking_id = sb.booking_id
        LEFT JOIN customer c ON sb.customer_id = c.customer_id
        LEFT JOIN car car ON s.car_id = car.car_id
        LEFT JOIN brand b ON car.brand_id = b.brand_id
        LEFT JOIN color col ON car.color_id = col.color_id
        LEFT JOIN ${staffTableName} st ON s.staff_id = st.staff_id
        LEFT JOIN specialization sp ON st.specialization_id = sp.specialization_id
        WHERE s.staff_id = ?
        ORDER BY
          CASE WHEN LOWER(COALESCE(s.status, 'pending')) IN ('pending', 'scheduled') THEN 0 ELSE 1 END,
          s.service_date ASC,
          s.service_id DESC
      `,
      [staffId]
    );

    return res.json({
      success: true,
      services,
    });
  } catch (error) {
    console.error("Get staff services error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching assigned services.",
    });
  }
});

router.patch("/staff/:staffId/services/:serviceId", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { staffId, serviceId } = req.params;
    const { status } = req.body || {};
    const normalizedStatus = String(status || "").trim().toLowerCase();
    const allowedStatuses = ["pending", "scheduled", "in-progress", "completed"];

    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be one of pending, scheduled, in-progress, or completed.",
      });
    }

    const [serviceRows] = await connection.query(
      `
        SELECT service_id, staff_id, booking_id
        FROM service
        WHERE service_id = ?
          AND staff_id = ?
        LIMIT 1
      `,
      [serviceId, staffId]
    );

    if (serviceRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Assigned service not found for this staff member.",
      });
    }

    await connection.beginTransaction();

    await connection.query(
      `
        UPDATE service
        SET status = ?
        WHERE service_id = ?
      `,
      [normalizedStatus, serviceId]
    );

    if (serviceRows[0].booking_id) {
      const bookingStatus = normalizedStatus === "completed" ? "completed" : normalizedStatus;

      await connection.query(
        `
          UPDATE service_booking
          SET booking_status = ?
          WHERE booking_id = ?
        `,
        [bookingStatus, serviceRows[0].booking_id]
      );
    }

    await connection.commit();

    return res.json({
      success: true,
      message: "Service status updated successfully.",
      status: normalizedStatus,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Update staff service status error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating service status.",
    });
  } finally {
    connection.release();
  }
});

router.get("/customers/:customerId/insurance-requests", async (req, res) => {
  try {
    const { customerId } = req.params;

    const [requests] = await pool.query(
      `
        SELECT
          ir.request_id,
          ir.customer_id,
          ir.insurance_id,
          ir.car_id,
          ir.request_status,
          i.insurance_type,
          i.coverage_details,
          i.insurance_price,
          i.duration,
          c.model,
          c.year,
          c.image,
          b.brand_name,
          col.color_name,
          (
            SELECT rb.rental_id
            FROM rental_booking rb
            WHERE rb.customer_id = ir.customer_id
              AND rb.car_id = ir.car_id
            ORDER BY rb.end_date DESC, rb.rental_id DESC
            LIMIT 1
          ) AS rental_id,
          (
            SELECT rb.start_date
            FROM rental_booking rb
            WHERE rb.customer_id = ir.customer_id
              AND rb.car_id = ir.car_id
            ORDER BY rb.end_date DESC, rb.rental_id DESC
            LIMIT 1
          ) AS rental_start_date,
          (
            SELECT rb.end_date
            FROM rental_booking rb
            WHERE rb.customer_id = ir.customer_id
              AND rb.car_id = ir.car_id
            ORDER BY rb.end_date DESC, rb.rental_id DESC
            LIMIT 1
          ) AS rental_end_date
        FROM insurance_request ir
        JOIN insurance i ON i.insurance_id = ir.insurance_id
        JOIN car c ON c.car_id = ir.car_id
        JOIN brand b ON b.brand_id = c.brand_id
        JOIN color col ON col.color_id = c.color_id
        WHERE ir.customer_id = ?
        ORDER BY ir.request_id DESC
      `,
      [customerId]
    );

    await attachInsuranceDocuments(requests);

    return res.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("Get customer insurance requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching insurance requests.",
    });
  }
});

router.get("/insurance-requests", async (req, res) => {
  try {
    const [requests] = await pool.query(
      `
        SELECT
          ir.request_id,
          ir.customer_id,
          ir.insurance_id,
          ir.car_id,
          ir.request_status,
          cu.full_name,
          cu.email,
          cu.phone,
          i.insurance_type,
          i.coverage_details,
          i.insurance_price,
          i.duration,
          c.model,
          c.year,
          c.image,
          b.brand_name,
          col.color_name,
          (
            SELECT rb.rental_id
            FROM rental_booking rb
            WHERE rb.customer_id = ir.customer_id
              AND rb.car_id = ir.car_id
            ORDER BY rb.end_date DESC, rb.rental_id DESC
            LIMIT 1
          ) AS rental_id,
          (
            SELECT rb.start_date
            FROM rental_booking rb
            WHERE rb.customer_id = ir.customer_id
              AND rb.car_id = ir.car_id
            ORDER BY rb.end_date DESC, rb.rental_id DESC
            LIMIT 1
          ) AS rental_start_date,
          (
            SELECT rb.end_date
            FROM rental_booking rb
            WHERE rb.customer_id = ir.customer_id
              AND rb.car_id = ir.car_id
            ORDER BY rb.end_date DESC, rb.rental_id DESC
            LIMIT 1
          ) AS rental_end_date
        FROM insurance_request ir
        JOIN customer cu ON cu.customer_id = ir.customer_id
        JOIN insurance i ON i.insurance_id = ir.insurance_id
        JOIN car c ON c.car_id = ir.car_id
        JOIN brand b ON b.brand_id = c.brand_id
        JOIN color col ON col.color_id = c.color_id
        ORDER BY
          CASE WHEN LOWER(COALESCE(ir.request_status, 'pending')) = 'pending' THEN 0 ELSE 1 END,
          ir.request_id DESC
      `
    );

    await attachInsuranceDocuments(requests);

    return res.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("Get insurance requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching insurance requests.",
    });
  }
});

router.post("/insurance-request", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customer_id,
      car_id,
      rental_id,
      insurance_id,
      request_status,
    } = req.body || {};

    if (!customer_id || !car_id || !insurance_id) {
      return res.status(400).json({
        success: false,
        message: "customer_id, car_id, and insurance_id are required.",
      });
    }

    const statusValue = String(request_status || "pending").trim().toLowerCase() || "pending";

    const [customerRows] = await connection.query(
      "SELECT customer_id FROM customer WHERE customer_id = ? LIMIT 1",
      [customer_id]
    );

    if (customerRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const [carRows] = await connection.query(
      "SELECT car_id FROM car WHERE car_id = ? LIMIT 1",
      [car_id]
    );

    if (carRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    const [planRows] = await connection.query(
      "SELECT insurance_id, insurance_type FROM insurance WHERE insurance_id = ? LIMIT 1",
      [insurance_id]
    );

    if (planRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Insurance plan not found.",
      });
    }

    if (rental_id) {
      const [rentalRows] = await connection.query(
        `
          SELECT rental_id
          FROM rental_booking
          WHERE rental_id = ? AND customer_id = ? AND car_id = ?
          LIMIT 1
        `,
        [rental_id, customer_id, car_id]
      );

      if (rentalRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Rental booking not found for this customer and car.",
        });
      }
    }

    const [columnRows] = await connection.query(
      `
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'insurance_request'
      `
    );

    const availableColumns = new Set(columnRows.map((row) => row.column_name));

    const insertColumns = [];
    const insertValues = [];

    if (availableColumns.has("customer_id")) {
      insertColumns.push("customer_id");
      insertValues.push(customer_id);
    }

    if (availableColumns.has("car_id")) {
      insertColumns.push("car_id");
      insertValues.push(car_id);
    }

    if (availableColumns.has("rental_id")) {
      insertColumns.push("rental_id");
      insertValues.push(rental_id || null);
    }

    if (availableColumns.has("insurance_id")) {
      insertColumns.push("insurance_id");
      insertValues.push(insurance_id);
    }

    if (availableColumns.has("insurance_type")) {
      insertColumns.push("insurance_type");
      insertValues.push(planRows[0].insurance_type);
    }

    if (availableColumns.has("request_status")) {
      insertColumns.push("request_status");
      insertValues.push(statusValue || "pending");
    }

    if (availableColumns.has("request_date")) {
      insertColumns.push("request_date");
    }

    if (insertColumns.length === 0) {
      return res.status(500).json({
        success: false,
        message: "insurance_request table columns could not be resolved.",
      });
    }

    const placeholders = insertColumns
      .map((columnName) => (columnName === "request_date" ? "NOW()" : "?"))
      .join(", ");

    const [insertResult] = await connection.query(
      `
        INSERT INTO insurance_request (${insertColumns.join(", ")})
        VALUES (${placeholders})
      `,
      insertValues
    );

    return res.status(201).json({
      success: true,
      message: "Insurance request submitted successfully.",
      request_id: insertResult.insertId,
      request_status: statusValue || "pending",
      insurance_id: Number(insurance_id),
      insurance_type: planRows[0].insurance_type,
    });
  } catch (error) {
    console.error("Create insurance request (singular endpoint) error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating insurance request.",
    });
  } finally {
    connection.release();
  }
});

router.post("/insurance-requests", insuranceUpload.array("documents", 5), async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customer_id,
      rental_id,
      car_id,
      insurance_id,
      start_date,
      end_date,
      total_price,
      deposit_amount,
    } = req.body;
    const uploadedFiles = Array.isArray(req.files) ? req.files : [];

    if (!customer_id || !car_id || !insurance_id) {
      return res.status(400).json({
        success: false,
        message: "Customer, car, and insurance plan are required.",
      });
    }

    if (uploadedFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one required document.",
      });
    }

    const [customerRows] = await connection.query(
      "SELECT customer_id FROM customer WHERE customer_id = ? LIMIT 1",
      [customer_id]
    );

    if (customerRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    let targetRentalId = rental_id || null;
    let rentalStartDate = null;
    let rentalEndDate = null;

    if (targetRentalId) {
      const [rentalRows] = await connection.query(
        `
          SELECT rental_id, customer_id, car_id, start_date, end_date
          FROM rental_booking
          WHERE rental_id = ? AND customer_id = ? AND car_id = ?
          LIMIT 1
        `,
        [targetRentalId, customer_id, car_id]
      );

      if (rentalRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Rental booking not found for this customer and car.",
        });
      }

      rentalStartDate = rentalRows[0].start_date;
      rentalEndDate = rentalRows[0].end_date;
    } else {
      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: "Rental dates are required to continue to insurance.",
        });
      }

      const parsedStartDate = parseDateOnly(start_date);
      const parsedEndDate = parseDateOnly(end_date);

      if (!parsedStartDate || !parsedEndDate || parsedEndDate < parsedStartDate) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid rental date range.",
        });
      }

      rentalStartDate = start_date;
      rentalEndDate = end_date;
    }

    const [planRows] = await connection.query(
      "SELECT insurance_id FROM insurance WHERE insurance_id = ? LIMIT 1",
      [insurance_id]
    );

    if (planRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Selected insurance plan was not found.",
      });
    }

    const [existingRequestRows] = await connection.query(
      `
        SELECT request_id
        FROM insurance_request
        WHERE customer_id = ?
          AND insurance_id = ?
          AND car_id = ?
          AND LOWER(COALESCE(request_status, 'pending')) = 'pending'
        LIMIT 1
      `,
      [customer_id, insurance_id, car_id]
    );

    if (existingRequestRows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "A pending insurance request already exists for this plan and car.",
      });
    }

    await connection.beginTransaction();
    await ensureCarAvailabilitySchema(connection);
    await ensureRentalBookingStatusSchema(connection);

    const [carRows] = await connection.query(
      "SELECT car_id, availability_status FROM car WHERE car_id = ? LIMIT 1 FOR UPDATE",
      [car_id]
    );

    if (carRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    if (!targetRentalId && String(carRows[0].availability_status || "available").toLowerCase() !== "available") {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "This car is no longer available",
      });
    }

    if (!targetRentalId) {
      const [rentalInsert] = await connection.query(
        `
          INSERT INTO rental_booking (
            customer_id,
            car_id,
            insurance_id,
            booking_status,
            start_date,
            end_date,
            total_price,
            deposit_amount
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          customer_id,
          car_id,
          null,
          "pending",
          rentalStartDate,
          rentalEndDate,
          total_price ?? null,
          deposit_amount ?? null,
        ]
      );

      targetRentalId = rentalInsert.insertId;
    } else {
      const [lockedRentalRows] = await connection.query(
        `
          SELECT rental_id, booking_status
          FROM rental_booking
          WHERE rental_id = ?
            AND customer_id = ?
            AND car_id = ?
          LIMIT 1
          FOR UPDATE
        `,
        [targetRentalId, customer_id, car_id]
      );

      if (lockedRentalRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: "Rental booking not found for this customer and car.",
        });
      }

      const rentalStatus = String(lockedRentalRows[0].booking_status || "pending").toLowerCase();
      if (["confirmed", "completed", "cancelled", "rejected"].includes(rentalStatus)) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: "This rental cannot be updated with a new insurance request.",
        });
      }
    }

    await connection.query(
      `
        UPDATE rental_booking
        SET booking_status = 'pending'
        WHERE rental_id = ?
      `,
      [targetRentalId]
    );

    await connection.query(
      `
        UPDATE car
        SET availability_status = 'reserved'
        WHERE car_id = ?
          AND availability_status <> 'sold'
      `,
      [car_id]
    );

    const [requestTableColumns] = await connection.query(
      `
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'insurance_request'
      `
    );

    const requestColumnSet = new Set(requestTableColumns.map((column) => column.column_name));

    const requestInsertColumns = ["customer_id", "insurance_id", "car_id", "request_status"];
    const requestInsertValues = [customer_id, insurance_id, car_id, "pending"];

    if (requestColumnSet.has("rental_id")) {
      requestInsertColumns.push("rental_id");
      requestInsertValues.push(targetRentalId);
    }

    const [requestResult] = await connection.query(
      `
        INSERT INTO insurance_request (${requestInsertColumns.join(", ")})
        VALUES (${requestInsertColumns.map(() => "?").join(", ")})
      `,
      requestInsertValues
    );

    const requestId = requestResult.insertId;

    const docTypeLabels = ["identity_document", "driver_license"];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      const filePath = `/uploads/insurance-documents/${path.basename(file.path)}`;
      const docType = docTypeLabels[i] || "insurance_document";

      const [documentResult] = await connection.query(
        `
          INSERT INTO document (customer_id, doc_type, upload_date, file_path)
          VALUES (?, ?, CURDATE(), ?)
        `,
        [customer_id, docType, filePath]
      );

      await connection.query(
        `
          INSERT INTO insurance_request_document (request_id, document_id)
          VALUES (?, ?)
        `,
        [requestId, documentResult.insertId]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Insurance request submitted successfully.",
      request_id: requestId,
      rental_id: targetRentalId,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create insurance request error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating insurance request.",
    });
  } finally {
    connection.release();
  }
});

router.patch("/insurance-requests/:requestId", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { requestId } = req.params;
    const { status, rental_id } = req.body;
    const normalizedStatus = String(status || "").trim().toLowerCase();

    if (!["approved", "rejected"].includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected.",
      });
    }

    await ensureRentalBookingStatusSchema(connection);

    const [requestRows] = await connection.query(
      `
        SELECT request_id, customer_id, insurance_id, car_id, request_status
        FROM insurance_request
        WHERE request_id = ?
        LIMIT 1
      `,
      [requestId]
    );

    if (requestRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Insurance request not found.",
      });
    }

    const insuranceRequest = requestRows[0];

    const currentRequestStatus = String(insuranceRequest.request_status || "pending").toLowerCase();
    if (currentRequestStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "Only pending insurance requests can be reviewed.",
      });
    }

    await connection.beginTransaction();

    await connection.query(
      `
        UPDATE insurance_request
        SET request_status = ?
        WHERE request_id = ?
      `,
      [normalizedStatus, requestId]
    );

    if (normalizedStatus === "approved") {
      let targetRentalId = rental_id;

      if (!targetRentalId) {
        const [rentalRows] = await connection.query(
          `
            SELECT rental_id
            FROM rental_booking
            WHERE customer_id = ?
              AND car_id = ?
            ORDER BY
              CASE
                WHEN LOWER(COALESCE(booking_status, 'pending')) IN ('pending', 'reserved') THEN 0
                WHEN LOWER(COALESCE(booking_status, 'pending')) = 'confirmed' THEN 1
                ELSE 2
              END,
              end_date DESC,
              rental_id DESC
            LIMIT 1
          `,
          [insuranceRequest.customer_id, insuranceRequest.car_id]
        );

        targetRentalId = rentalRows[0]?.rental_id || null;
      }

      if (!targetRentalId) {
        throw new Error("No rental booking found to link the approved insurance plan.");
      }

      await connection.query(
        `
          UPDATE rental_booking
          SET insurance_id = ?,
              booking_status = 'confirmed'
          WHERE rental_id = ?
        `,
        [insuranceRequest.insurance_id, targetRentalId]
      );

      await ensureCarAvailabilitySchema(connection);
      await connection.query(
        `
          UPDATE car
          SET availability_status = 'rented'
          WHERE car_id = ?
            AND availability_status <> 'sold'
        `,
        [insuranceRequest.car_id]
      );
    }

    if (normalizedStatus === "rejected") {
      let targetRentalId = rental_id;

      if (!targetRentalId) {
        const [rentalRows] = await connection.query(
          `
            SELECT rental_id
            FROM rental_booking
            WHERE customer_id = ?
              AND car_id = ?
            ORDER BY end_date DESC, rental_id DESC
            LIMIT 1
          `,
          [insuranceRequest.customer_id, insuranceRequest.car_id]
        );

        targetRentalId = rentalRows[0]?.rental_id || null;
      }

      if (targetRentalId) {
        await connection.query(
          `
            UPDATE rental_booking
            SET booking_status = 'rejected'
            WHERE rental_id = ?
          `,
          [targetRentalId]
        );
      }

      await ensureCarAvailabilitySchema(connection);
      await connection.query(
        `
          UPDATE car
          SET availability_status = 'available'
          WHERE car_id = ?
            AND availability_status <> 'sold'
        `,
        [insuranceRequest.car_id]
      );
    }

    await connection.commit();

    return res.json({
      success: true,
      message: `Insurance request ${normalizedStatus} successfully.`,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Update insurance request error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating insurance request.",
    });
  } finally {
    connection.release();
  }
});

router.get("/colors", async (req, res) => {
  try {
    const [colors] = await pool.query(
      `
        SELECT color_id, color_name
        FROM color
        ORDER BY color_id ASC
      `
    );

    res.json(colors);
  } catch (error) {
    console.error("Get colors error:", error);
    res.status(500).json({ message: "Server error while fetching colors." });
  }
});

router.get("/service-catalog", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT catalog_id, service_key, service_name, description, price FROM service_catalog ORDER BY catalog_id ASC"
    );
    res.json({ success: true, services: rows });
  } catch (error) {
    console.error("Get service catalog error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching service catalog." });
  }
});

// ── POST /cars ────────────────────────────────────────────────────────────────
const carFields = carUpload.fields([
  { name: "main_image",   maxCount: 1 },
  { name: "extra_images", maxCount: 4 },
]);
router.post("/cars", (req, res, next) => {
  carFields(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
}, async (req, res) => {
  const {
    brand_id, model, year, color_id, price,
    mileage, seats, transmission, fuel_type,
    description, availability_status,
  } = req.body || {};

  if (!model || !price) {
    return res.status(400).json({ success: false, message: "model and price are required." });
  }

  const mainFile      = req.files?.main_image?.[0]    ?? null;
  const extraFiles    = req.files?.extra_images        ?? [];
  const mainImageUrl  = mainFile ? `/uploads/cars/${mainFile.filename}` : null;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      `INSERT INTO car (brand_id, color_id, availability_status, price, model, year, image, mileage, seats, transmission, fuel_type, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        brand_id       || null,
        color_id       || null,
        availability_status || "available",
        price,
        model,
        year           || null,
        mainImageUrl,
        mileage        || null,
        seats          || null,
        transmission   || null,
        fuel_type      || null,
        description    || null,
      ]
    );

    const carId = result.insertId;

    for (const file of extraFiles) {
      await connection.query(
        `INSERT INTO car_images (car_id, image_url) VALUES (?, ?)`,
        [carId, `/uploads/cars/${file.filename}`]
      );
    }

    await connection.commit();

    const [[created]] = await connection.query(
      `SELECT c.car_id, c.brand_id, c.color_id, c.price, c.model, c.year, c.image,
              c.mileage, c.seats, c.transmission, c.fuel_type, c.description,
              c.availability_status, b.brand_name, col.color_name
       FROM car c
       LEFT JOIN brand b   ON c.brand_id  = b.brand_id
       LEFT JOIN color col ON c.color_id  = col.color_id
       WHERE c.car_id = ?`,
      [carId]
    );

    const [imgs] = await connection.query(
      `SELECT image_url FROM car_images WHERE car_id = ? ORDER BY image_id ASC`,
      [carId]
    );
    created.images = imgs.map(i => i.image_url);
    if (created.images.length === 0 && created.image) created.images = [created.image];

    return res.status(201).json({ success: true, car: created });
  } catch (error) {
    await connection.rollback();
    console.error("POST /cars error:", error);
    return res.status(500).json({ success: false, message: "Server error while creating car." });
  } finally {
    connection.release();
  }
});

router.get("/cars", async (req, res) => {
  try {
    await ensureCarAvailabilitySchema(pool);

    const [cars] = await pool.query(`
      SELECT 
        c.car_id,
        c.brand_id,
        c.color_id,
        c.price,
        c.model,
        c.year,
        c.image,
        c.mileage,
        c.seats,
        c.transmission,
        c.fuel_type,
        c.description,
        c.availability_status,
        b.brand_name,
        col.color_name
      FROM car c
      JOIN brand b ON c.brand_id = b.brand_id
      JOIN color col ON c.color_id = col.color_id
      ORDER BY c.car_id DESC
    `);

    for (const car of cars) {
      const [images] = await pool.query(
        `
        SELECT image_url
        FROM car_images
        WHERE car_id = ?
        ORDER BY image_id ASC
        `,
        [car.car_id]
      );

      car.images = images.map((img) => img.image_url);

      if (car.images.length === 0 && car.image) {
        car.images = [car.image];
      }
    }

    res.json(cars);
  } catch (error) {
    console.error("Get cars error:", error);
    res.status(500).json({ message: "Server error while fetching cars." });
  }
});

router.get("/cars/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await ensureCarAvailabilitySchema(pool);

    const [rows] = await pool.query(
      `
      SELECT 
        c.car_id,
        c.color_id,
        c.price,
        c.model,
        c.year,
        c.image,
        c.mileage,
        c.seats,
        c.transmission,
        c.fuel_type,
        c.description,
        c.availability_status,
        b.brand_name,
        col.color_name
      FROM car c
      JOIN brand b ON c.brand_id = b.brand_id
      JOIN color col ON c.color_id = col.color_id
      WHERE c.car_id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Car not found." });
    }

    const car = rows[0];

    const [images] = await pool.query(
      `
      SELECT image_url
      FROM car_images
      WHERE car_id = ?
      ORDER BY image_id ASC
      `,
      [car.car_id]
    );

    car.images = images.map((img) => img.image_url);

    if (car.images.length === 0 && car.image) {
      car.images = [car.image];
    }

    res.json(car);
  } catch (error) {
    console.error("Get car details error:", error);
    res.status(500).json({ message: "Server error while fetching car details." });
  }
});

router.get("/customers/:customerId/purchases", async (req, res) => {
  try {
    const { customerId } = req.params;
    await ensureRentalBookingStatusSchema(pool);

    const [purchases] = await pool.query(
      `
        SELECT
          cs.sale_id,
          cs.sale_price,
          cs.payment_method,
          cs.sale_date,
          c.car_id,
          c.model,
          c.year,
          c.image,
          c.mileage,
          c.seats,
          c.transmission,
          c.fuel_type,
          c.description,
          b.brand_name,
          col.color_name
        FROM car_sales cs
        JOIN car c ON cs.car_id = c.car_id
        JOIN brand b ON c.brand_id = b.brand_id
        JOIN color col ON c.color_id = col.color_id
        WHERE cs.customer_id = ?
        ORDER BY cs.sale_date DESC, cs.sale_id DESC
      `,
      [customerId]
    );

    for (const purchase of purchases) {
      const [images] = await pool.query(
        `
          SELECT image_url
          FROM car_images
          WHERE car_id = ?
          ORDER BY image_id ASC
        `,
        [purchase.car_id]
      );

      purchase.images = images.map((img) => img.image_url);

      if (purchase.images.length === 0 && purchase.image) {
        purchase.images = [purchase.image];
      }
    }

    const purchasedCarIds = [...new Set(purchases.map((purchase) => purchase.car_id).filter(Boolean))];
    const reviewsByCarId = new Map();

    if (purchasedCarIds.length > 0) {
      const placeholders = purchasedCarIds.map(() => "?").join(", ");
      const [reviews] = await pool.query(
        `
          SELECT review_id, customer_id, car_id, rating, comment
          FROM review
          WHERE customer_id = ?
            AND car_id IN (${placeholders})
          ORDER BY review_id DESC
        `,
        [customerId, ...purchasedCarIds]
      );

      for (const review of reviews) {
        if (!reviewsByCarId.has(review.car_id)) {
          reviewsByCarId.set(review.car_id, review);
        }
      }
    }

    for (const purchase of purchases) {
      purchase.customer_review = reviewsByCarId.get(purchase.car_id) || null;
    }

    const [rentals] = await pool.query(
      `
        SELECT
          rb.rental_id,
          rb.customer_id,
          rb.car_id,
          rb.booking_status,
          rb.start_date,
          rb.end_date,
          rb.total_price,
          rb.deposit_amount,
          c.model,
          c.year,
          c.image,
          c.mileage,
          c.transmission,
          c.fuel_type,
          c.seats,
          c.description,
          b.brand_name,
          col.color_name
        FROM rental_booking rb
        JOIN car c ON rb.car_id = c.car_id
        JOIN brand b ON c.brand_id = b.brand_id
        JOIN color col ON c.color_id = col.color_id
        WHERE rb.customer_id = ?
        ORDER BY rb.end_date DESC, rb.rental_id DESC
      `,
      [customerId]
    );

    for (const rental of rentals) {
      const [images] = await pool.query(
        `
          SELECT image_url
          FROM car_images
          WHERE car_id = ?
          ORDER BY image_id ASC
        `,
        [rental.car_id]
      );

      rental.images = images.map((img) => img.image_url);

      if (rental.images.length === 0 && rental.image) {
        rental.images = [rental.image];
      }
    }

    return res.json({
      success: true,
      purchases,
      rentals,
    });
  } catch (error) {
    console.error("Get customer purchases error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching purchased cars.",
    });
  }
});

router.post("/reviews", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customer_id,
      car_id,
      rating,
      comment,
    } = req.body || {};

    const normalizedRating = Number(rating);
    const normalizedComment = String(comment || "").trim();

    if (!customer_id || !car_id) {
      return res.status(400).json({
        success: false,
        message: "Customer and car are required.",
      });
    }

    if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5.",
      });
    }

    await connection.beginTransaction();

    const [purchaseRows] = await connection.query(
      `
        SELECT sale_id
        FROM car_sales
        WHERE customer_id = ?
          AND car_id = ?
        LIMIT 1
      `,
      [customer_id, car_id]
    );

    if (purchaseRows.length === 0) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: "Only customers who purchased this car can write a review.",
      });
    }

    const [existingReviewRows] = await connection.query(
      `
        SELECT review_id
        FROM review
        WHERE customer_id = ?
          AND car_id = ?
        LIMIT 1
      `,
      [customer_id, car_id]
    );

    if (existingReviewRows.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "You already reviewed this purchased car.",
      });
    }

    const [insertResult] = await connection.query(
      `
        INSERT INTO review (customer_id, car_id, rating, comment)
        VALUES (?, ?, ?, ?)
      `,
      [customer_id, car_id, normalizedRating, normalizedComment || null]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review: {
        review_id: insertResult.insertId,
        customer_id: Number(customer_id),
        car_id: Number(car_id),
        rating: normalizedRating,
        comment: normalizedComment,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create review error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting review.",
    });
  } finally {
    connection.release();
  }
});

router.get("/customers/:customerId/rentals", async (req, res) => {
  try {
    const { customerId } = req.params;
    await ensureRentalBookingStatusSchema(pool);

    const [rentals] = await pool.query(
      `
        SELECT
          rb.rental_id,
          rb.customer_id,
          rb.car_id,
          rb.booking_status,
          rb.start_date,
          rb.end_date,
          rb.total_price,
          rb.deposit_amount,
          c.model,
          c.year,
          c.image,
          c.mileage,
          c.transmission,
          c.fuel_type,
          c.seats,
          c.description,
          b.brand_name,
          col.color_name
        FROM rental_booking rb
        JOIN car c ON rb.car_id = c.car_id
        JOIN brand b ON c.brand_id = b.brand_id
        JOIN color col ON c.color_id = col.color_id
        WHERE rb.customer_id = ?
        ORDER BY rb.end_date DESC, rb.rental_id DESC
      `,
      [customerId]
    );

    for (const rental of rentals) {
      const [images] = await pool.query(
        `
          SELECT image_url
          FROM car_images
          WHERE car_id = ?
          ORDER BY image_id ASC
        `,
        [rental.car_id]
      );

      rental.images = images.map((img) => img.image_url);

      if (rental.images.length === 0 && rental.image) {
        rental.images = [rental.image];
      }
    }

    return res.json({
      success: true,
      rentals,
    });
  } catch (error) {
    console.error("Get customer rentals error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching rentals.",
    });
  }
});

// ── PUT /rentals/:id/extend ───────────────────────────────────────────────────
router.put("/rentals/:id/extend", async (req, res) => {
  try {
    const { id } = req.params;
    const { new_end_date, extra_cost } = req.body || {};
    if (!new_end_date) return res.status(400).json({ success: false, message: "new_end_date is required." });

    const [[rental]] = await pool.query(
      `SELECT rental_id, end_date, total_price FROM rental_booking WHERE rental_id = ? LIMIT 1`,
      [id]
    );
    if (!rental) return res.status(404).json({ success: false, message: "Rental not found." });

    const currentEnd = new Date(rental.end_date);
    const newEnd = new Date(new_end_date);
    if (newEnd <= currentEnd) return res.status(400).json({ success: false, message: "New end date must be after current end date." });

    const newTotal = Number(rental.total_price || 0) + Number(extra_cost || 0);
    await pool.query(
      `UPDATE rental_booking SET end_date = ?, total_price = ? WHERE rental_id = ?`,
      [new_end_date, newTotal, id]
    );
    return res.json({ success: true, message: "Rental extended.", new_end_date, new_total: newTotal });
  } catch (error) {
    console.error("PUT /rentals/:id/extend error:", error);
    return res.status(500).json({ success: false, message: "Server error while extending rental." });
  }
});

router.post("/rentals", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customer_id,
      car_id,
      insurance_id = null,
      start_date,
      end_date,
      total_price,
      deposit_amount,
    } = req.body;

    if (!customer_id || !car_id || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: "Customer, car, start date, and end date are required.",
      });
    }

    const startDate = parseDateOnly(start_date);
    const endDate = parseDateOnly(end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!startDate || !endDate || endDate < startDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid rental period.",
      });
    }

    if (startDate < today) {
      return res.status(400).json({
        success: false,
        message: "Past dates are not allowed for rental booking.",
      });
    }

    await connection.beginTransaction();
    await ensureCarAvailabilitySchema(connection);
    await ensureRentalBookingStatusSchema(connection);

    const [customerRows] = await connection.query(
      "SELECT customer_id FROM customer WHERE customer_id = ? LIMIT 1",
      [customer_id]
    );

    if (customerRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const [carRows] = await connection.query(
      "SELECT car_id, availability_status FROM car WHERE car_id = ? LIMIT 1 FOR UPDATE",
      [car_id]
    );

    if (carRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    if (String(carRows[0].availability_status || "available").toLowerCase() !== "available") {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "This car is no longer available",
      });
    }

    const [result] = await connection.query(
      `
        INSERT INTO rental_booking (
          customer_id,
          car_id,
          insurance_id,
          booking_status,
          start_date,
          end_date,
          total_price,
          deposit_amount
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        customer_id,
        car_id,
        insurance_id,
        "pending",
        start_date,
        end_date,
        total_price ?? null,
        deposit_amount ?? null,
      ]
    );

    const nextStatus = "reserved";

    await connection.query(
      "UPDATE car SET availability_status = ? WHERE car_id = ?",
      [nextStatus, car_id]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Rental booking created in pending state. Insurance approval is required for confirmation.",
      rental_id: result.insertId,
      booking_status: "pending",
      availability_status: nextStatus,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create rental booking error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating rental booking.",
    });
  } finally {
    connection.release();
  }
});

router.post("/checkout", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      customer_id,
      car_id,
      personal_info,
      payment_info,
    } = req.body;

    if (!customer_id || !car_id || !personal_info || !payment_info) {
      return res.status(400).json({
        success: false,
        message: "Missing checkout payload data.",
      });
    }

    const requiredPersonal = [
      personal_info.first_name,
      personal_info.last_name,
      personal_info.email,
      personal_info.phone,
      personal_info.address,
      personal_info.city,
      personal_info.country,
    ];

    if (requiredPersonal.some((value) => !String(value || "").trim())) {
      return res.status(400).json({
        success: false,
        message: "All required personal information fields must be provided.",
      });
    }

    if (!payment_info.payment_method || !payment_info.billing_address) {
      return res.status(400).json({
        success: false,
        message: "Payment method and billing address are required.",
      });
    }

    const [customerRows] = await connection.query(
      "SELECT customer_id FROM customer WHERE customer_id = ? LIMIT 1",
      [customer_id]
    );

    if (customerRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    await connection.beginTransaction();
    await ensureCarAvailabilitySchema(connection);

    const [carRows] = await connection.query(
      "SELECT car_id, price, availability_status FROM car WHERE car_id = ? LIMIT 1 FOR UPDATE",
      [car_id]
    );

    if (carRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    if (String(carRows[0].availability_status || "available").toLowerCase() !== "available") {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "This car is no longer available",
      });
    }

    const carPrice = Number(carRows[0].price || 0);
    const paymentTableName = await resolvePaymentTableName();

    const [personalResult] = await connection.query(
      `
        INSERT INTO customer_personal_info (
          customer_id,
          first_name,
          last_name,
          email,
          phone,
          national_id,
          address,
          city,
          country,
          zip_code,
          notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        customer_id,
        personal_info.first_name.trim(),
        personal_info.last_name.trim(),
        personal_info.email.trim(),
        personal_info.phone.trim(),
        personal_info.national_id?.trim() || null,
        personal_info.address.trim(),
        personal_info.city.trim(),
        personal_info.country.trim(),
        personal_info.zip_code?.trim() || null,
        personal_info.notes?.trim() || null,
      ]
    );

    const personalInfoId = personalResult.insertId;

    await connection.query(
      `
        INSERT INTO ${paymentTableName} (
          personal_info_id,
          customer_id,
          car_id,
          payment_method,
          card_name,
          card_last4,
          expiry,
          bank_name,
          transfer_reference,
          billing_address,
          amount,
          payment_status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        personalInfoId,
        customer_id,
        car_id,
        payment_info.payment_method,
        payment_info.card_name?.trim() || null,
        payment_info.card_last4?.trim() || null,
        payment_info.expiry?.trim() || null,
        payment_info.bank_name?.trim() || null,
        payment_info.transfer_reference?.trim() || null,
        payment_info.billing_address.trim(),
        carPrice,
        payment_info.payment_status || "completed",
      ]
    );

    await connection.query(
      `
        INSERT INTO car_sales (
          customer_id,
          car_id,
          sale_price,
          payment_method,
          sale_date
        )
        VALUES (?, ?, ?, ?, CURDATE())
      `,
      [
        customer_id,
        car_id,
        carPrice,
        payment_info.payment_method,
      ]
    );

    await connection.query(
      "UPDATE car SET availability_status = 'sold' WHERE car_id = ?",
      [car_id]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Checkout information saved successfully.",
      personal_info_id: personalInfoId,
      payment_table: paymentTableName,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Checkout save error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while saving checkout information.",
    });
  } finally {
    connection.release();
  }
});

// ── Staff Dashboard APIs ────────────────────────────────────────────────────

router.get("/staff/services/:staffId", async (req, res) => {
  try {
    const { staffId } = req.params;
    const staffTableName = await resolveStaffTableName();

    const [services] = await pool.query(
      `SELECT
         sb.booking_id,
         sb.booking_id  AS service_id,
         sb.staff_id,
         sb.car_id,
         sb.service_type,
         sb.booking_date,
         sb.booking_time,
         sb.booking_status,
         sb.booking_status AS status,
         sb.vehicle_type,
         sb.notes,
         sb.external_brand,
         sb.external_model,
         sb.external_year,
         sb.external_color,
         sb.plate_number,
         sb.customer_notification,
         sb.customer_notified_at,
         c.customer_id,
         c.full_name  AS customer_name,
         c.email      AS customer_email,
         c.phone      AS customer_phone,
         car.model,
         car.year,
         car.image,
         b.brand_name,
         col.color_name,
         sp.specialization_name,
         st.full_name AS staff_name
       FROM service_booking sb
       LEFT JOIN customer c           ON sb.customer_id  = c.customer_id
       LEFT JOIN car car              ON sb.car_id        = car.car_id
       LEFT JOIN brand b              ON car.brand_id     = b.brand_id
       LEFT JOIN color col            ON car.color_id     = col.color_id
       LEFT JOIN ${staffTableName} st ON sb.staff_id      = st.staff_id
       LEFT JOIN specialization sp    ON st.specialization_id = sp.specialization_id
       WHERE (sb.staff_id = ? OR (sb.staff_id IS NULL AND LOWER(COALESCE(sb.booking_status,'pending')) = 'pending'))
       ORDER BY
         CASE WHEN LOWER(COALESCE(sb.booking_status,'pending')) = 'pending' THEN 0 ELSE 1 END,
         sb.booking_date ASC,
         sb.booking_id DESC`,
      [staffId]
    );

    const [[staffRow]] = await pool.query(
      `SELECT st.full_name, st.email, sp.specialization_name
       FROM ${staffTableName} st
       LEFT JOIN specialization sp ON st.specialization_id = sp.specialization_id
       WHERE st.staff_id = ? LIMIT 1`,
      [staffId]
    );

    return res.json({ success: true, services, staff: staffRow || null });
  } catch (error) {
    console.error("GET /staff/services/:staffId error:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching staff services." });
  }
});

router.put("/staff/services/:serviceId/status", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { serviceId } = req.params;
    const { status, staff_id, note } = req.body || {};
    const allowed = ["pending", "accepted", "rejected", "in_progress", "in-progress", "completed"];
    const normalized = String(status || "").trim().toLowerCase();

    if (!allowed.includes(normalized)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    // Normalise to DB-safe value
    const dbStatus = normalized === "in_progress" ? "in-progress" : normalized;

    const [[existing]] = await connection.query(
      `SELECT booking_id, staff_id FROM service_booking WHERE booking_id = ? LIMIT 1`,
      [serviceId]
    );

    if (!existing) {
      return res.status(404).json({ success: false, message: "Service not found." });
    }

    await connection.beginTransaction();

    const updates = ["booking_status = ?"];
    const values  = [dbStatus];

    if (staff_id && !existing.staff_id) {
      updates.push("staff_id = ?");
      values.push(staff_id);
    }

    const trimmedNote = note ? String(note).trim() : "";
    if (trimmedNote) {
      updates.push("customer_notification = ?", "customer_notified_at = NOW()");
      values.push(trimmedNote);
    }

    values.push(serviceId);
    await connection.query(
      `UPDATE service_booking SET ${updates.join(", ")} WHERE booking_id = ?`,
      values
    );

    // Keep service table in sync if it still exists
    try {
      await connection.query(
        `UPDATE service SET status = ? WHERE booking_id = ?`,
        [dbStatus, serviceId]
      );
    } catch { /* ignore if service table gone */ }

    await connection.commit();
    const assignedStaffId = staff_id || existing.staff_id;

    // Log the action
    const logActivity = {
      accepted:  `Accepted service request #SRV-${serviceId}`,
      rejected:  `Rejected service request #SRV-${serviceId}`,
      completed: `Marked service #SRV-${serviceId} as completed`,
      pending:   `Reset service #SRV-${serviceId} to pending`,
      "in-progress": `Started service #SRV-${serviceId}`,
    }[dbStatus] ?? `Updated service #SRV-${serviceId} status to "${dbStatus}"`;
    await insertLog(assignedStaffId, logActivity, Number(serviceId));

    return res.json({ success: true, message: "Status updated.", status: dbStatus, staff_id: assignedStaffId });
  } catch (error) {
    await connection.rollback();
    console.error("PUT /staff/services/:serviceId/status error:", error);
    return res.status(500).json({ success: false, message: "Server error while updating status." });
  } finally {
    connection.release();
  }
});

// ── Activity Logs ──────────────────────────────────────────────────────────────

async function ensureLogsSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      log_id     INT AUTO_INCREMENT PRIMARY KEY,
      staff_id   INT          NULL,
      activity   TEXT         NOT NULL,
      created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export async function insertLog(staffId, activity, serviceId = null) {
  try {
    await pool.query(
      `INSERT INTO logs (staff_id, activity, service_id) VALUES (?, ?, ?)`,
      [staffId ?? null, String(activity), serviceId ?? null]
    );
  } catch (err) {
    console.error("insertLog error:", err.message);
  }
}

// GET /staff/logs — all activity logs joined with staff name
router.get("/staff/logs", async (req, res) => {
  try {
    const staffTable = await resolveStaffTableName();
    const [logs] = await pool.query(`
      SELECT
        l.log_id,
        l.staff_id,
        s.full_name AS staff_name,
        l.activity,
        l.service_id,
        l.created_at
      FROM logs l
      LEFT JOIN ${staffTable} s ON s.staff_id = l.staff_id
      ORDER BY l.created_at DESC
      LIMIT 500
    `);
    return res.json({ success: true, logs });
  } catch (error) {
    console.error("GET /staff/logs error:", error);
    return res.status(500).json({ success: false, message: "Server error loading logs." });
  }
});

// ── GET /specializations ──────────────────────────────────────────────────────
router.get("/specializations", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT specialization_id, specialization_name FROM specialization ORDER BY specialization_name ASC`
    );
    res.json({ success: true, specializations: rows });
  } catch (error) {
    console.error("GET /specializations error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching specializations." });
  }
});

// ── PUT /service-bookings/:id/specialization ──────────────────────────────────
router.put("/service-bookings/:id/specialization", async (req, res) => {
  try {
    const { id } = req.params;
    const { specialization_id, staff_id } = req.body || {};
    await pool.query(
      `UPDATE service_booking SET specialization_id = ? WHERE booking_id = ?`,
      [specialization_id || null, id]
    );
    // Fetch specialization name for readable log
    let specName = specialization_id ? `ID: ${specialization_id}` : "none";
    try {
      const [[sp]] = await pool.query(`SELECT specialization_name FROM specialization WHERE specialization_id = ? LIMIT 1`, [specialization_id]);
      if (sp) specName = sp.specialization_name;
    } catch {}
    const action = specialization_id
      ? `Assigned specialization "${specName}" to service #SRV-${id}`
      : `Removed specialization from service #SRV-${id}`;
    await insertLog(staff_id ?? null, action, Number(id));
    return res.json({ success: true });
  } catch (error) {
    console.error("PUT /service-bookings/:id/specialization error:", error);
    return res.status(500).json({ success: false, message: "Server error while saving specialization." });
  }
});

// ── GET /brands ───────────────────────────────────────────────────────────────
router.get("/brands", async (req, res) => {
  try {
    const [brands] = await pool.query(
      `SELECT brand_id, brand_name FROM brand ORDER BY brand_name ASC`
    );
    res.json({ success: true, brands });
  } catch (error) {
    console.error("GET /brands error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching brands." });
  }
});

// ── PUT /cars/:id ─────────────────────────────────────────────────────────────
router.put("/cars/:id", async (req, res) => {
  const { id } = req.params;
  const { brand_id, model, year, color_id, price, mileage, availability_status, description } = req.body || {};

  const fields = [];
  const values = [];

  if (brand_id        !== undefined) { fields.push("brand_id = ?");           values.push(brand_id); }
  if (model           !== undefined) { fields.push("model = ?");               values.push(model); }
  if (year            !== undefined) { fields.push("year = ?");                values.push(year); }
  if (color_id        !== undefined) { fields.push("color_id = ?");            values.push(color_id); }
  if (price           !== undefined) { fields.push("price = ?");               values.push(price); }
  if (mileage         !== undefined) { fields.push("mileage = ?");             values.push(mileage); }
  if (availability_status !== undefined) { fields.push("availability_status = ?"); values.push(availability_status); }
  if (description     !== undefined) { fields.push("description = ?");         values.push(description); }

  if (fields.length === 0) {
    return res.status(400).json({ success: false, message: "No fields to update." });
  }

  try {
    values.push(id);
    await pool.query(`UPDATE car SET ${fields.join(", ")} WHERE car_id = ?`, values);
    const [[updated]] = await pool.query(
      `SELECT c.car_id, c.brand_id, c.color_id, c.price, c.model, c.year, c.image,
              c.mileage, c.seats, c.transmission, c.fuel_type, c.description,
              c.availability_status, b.brand_name, col.color_name
       FROM car c
       JOIN brand b ON c.brand_id = b.brand_id
       JOIN color col ON c.color_id = col.color_id
       WHERE c.car_id = ?`,
      [id]
    );
    if (!updated) return res.status(404).json({ success: false, message: "Car not found." });

    const [imgs] = await pool.query(`SELECT image_url FROM car_images WHERE car_id = ? ORDER BY image_id ASC`, [id]);
    updated.images = imgs.map(i => i.image_url);
    if (updated.images.length === 0 && updated.image) updated.images = [updated.image];

    return res.json({ success: true, car: updated });
  } catch (error) {
    console.error("PUT /cars/:id error:", error);
    return res.status(500).json({ success: false, message: "Server error while updating car." });
  }
});

// ── DELETE /cars/:id ──────────────────────────────────────────────────────────
router.delete("/cars/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM car_images WHERE car_id = ?`, [id]);
    const [result] = await pool.query(`DELETE FROM car WHERE car_id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Car not found." });
    }
    return res.json({ success: true, message: "Car deleted." });
  } catch (error) {
    console.error("DELETE /cars/:id error:", error);
    return res.status(500).json({ success: false, message: "Server error while deleting car." });
  }
});

export default router;
