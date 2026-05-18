import pool from "./db.js";

console.log("Testing database connection...");

try {
  const connection = await pool.getConnection();
  console.log("✅ Database connection successful");
  
  console.log("Testing cars query...");
  const [rows] = await connection.query(`
    SELECT 
      c.car_id,
      c.price,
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
    FROM car c
    JOIN brand b ON c.brand_id = b.brand_id
    JOIN color col ON c.color_id = col.color_id
    ORDER BY c.car_id DESC
  `);
  
  console.log("✅ Cars query successful");
  console.log("Found", rows.length, "cars");
  if (rows.length > 0) {
    console.log("First car:", JSON.stringify(rows[0], null, 2));
  }
  
  await connection.release();
} catch (error) {
  console.error("❌ Error:", error.message);
  if (error.code) console.error("Code:", error.code);
  if (error.errno) console.error("Errno:", error.errno);
}

process.exit(0);
