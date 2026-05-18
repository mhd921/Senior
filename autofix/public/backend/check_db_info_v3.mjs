import pool from "./db.js";

async function run() {
  try {
    const [infoRows] = await pool.query("SELECT DATABASE() as db_name, @@hostname as hostname, @@port as port");
    const info = infoRows[0];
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
