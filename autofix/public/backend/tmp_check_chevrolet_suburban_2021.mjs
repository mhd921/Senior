import pool from './db.js';

const [rows] = await pool.query(
  "SELECT car_id, model, image FROM car WHERE model = 'Suburban 2021' ORDER BY car_id DESC LIMIT 1"
);

if (!rows.length) {
  console.log(JSON.stringify({ exists: false }));
  process.exit(0);
}

const [images] = await pool.query('SELECT COUNT(*) AS c FROM car_images WHERE car_id = ?', [rows[0].car_id]);

console.log(
  JSON.stringify({
    exists: true,
    car_id: rows[0].car_id,
    model: rows[0].model,
    image: rows[0].image,
    galleryCount: images[0].c,
  })
);
process.exit(0);
