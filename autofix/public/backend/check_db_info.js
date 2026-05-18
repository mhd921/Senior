const db = require("./db");

db.query("SELECT DATABASE() as db_name, @@hostname as hostname, @@port as port", (err, results) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  const info = results[0];
  db.query("SELECT COUNT(*) as car_count FROM car", (err, results2) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    console.log(`DATABASE: ${info.db_name}`);
    console.log(`HOSTNAME: ${info.hostname}`);
    console.log(`PORT: ${info.port}`);
    console.log(`CAR_COUNT: ${results2[0].car_count}`);
    process.exit(0);
  });
});
