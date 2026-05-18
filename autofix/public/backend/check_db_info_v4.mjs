import pool from "./db.js";

console.log("Starting DB check script...");
async function run() {
  try {
    console.log("Executing Query 1...");
    const [infoRows] = await pool.query("SELECT DATABASE() as db_name, @@hostname as hostname, @@port as port");
    const info = infoRows[0];
    console.log("Executing Query 2...");
    const [carRows] = await pool.query("SELECT COUNT(*) as car_count FROM car");
    console.log(`DATABASE: ${info.db_name}`);
    console.log(`HOSTNAME: ${info.hostname}`);
    console.log(`PORT: ${info.port}`);
    console.log(`CAR_COUNT: ${carRows[0].car_count}`);
    process.exit(0);
  } catch (err) {
    console.error("Error detected:", err.message);
    process.exit(1);
  }
}

run();
