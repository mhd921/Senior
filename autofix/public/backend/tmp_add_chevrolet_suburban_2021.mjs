import pool from './db.js';

const primaryImage = '/images/car/Chevrolet-Suburban-2021-1280 1.jpg';
const galleryImages = [
  '/images/car/Chevrolet-Suburban-2021-1280 1.jpg',
  '/images/car/Chevrolet-Suburban-2021-1280-6ff6ed4e2b6d50ae5790b8c0e1c6516815.jpg',
  '/images/car/Chevrolet-Suburban-2021-1280-a8e1e8b16685e133666b356ae2d2960f30.jpg',
  '/images/car/Chevrolet-Suburban-2021-1280-b3e66452ab64421f317b1b2bc1c98eb819.jpg',
  '/images/car/Chevrolet-Suburban-2021-1280-dc51279b23e2125518f11466535a3865f4.jpg',
];

const conn = await pool.getConnection();
try {
  let brand_id;
  const [brands] = await conn.query("SELECT brand_id FROM brand WHERE LOWER(brand_name) = 'chevrolet' LIMIT 1");

  if (brands.length) {
    brand_id = brands[0].brand_id;
  } else {
    const [insertBrand] = await conn.query("INSERT INTO brand (brand_name) VALUES ('Chevrolet')");
    brand_id = insertBrand.insertId;
  }

  const [colors] = await conn.query('SELECT color_id FROM color LIMIT 1');
  const color_id = colors[0].color_id;

  const [result] = await conn.query(
    `INSERT INTO car (brand_id, model, year, price, seats, transmission, fuel_type, color_id, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [brand_id, 'Suburban 2021', 2021, 54500, 7, 'Automatic', 'Petrol', color_id, primaryImage]
  );

  const car_id = result.insertId;
  console.log('Inserted car_id:', car_id);

  for (const url of galleryImages) {
    await conn.query('INSERT INTO car_images (car_id, image_url) VALUES (?, ?)', [car_id, url]);
  }

  console.log('Done. car_id:', car_id, 'imageCount:', galleryImages.length);
} catch (e) {
  console.error('ERROR:', e.message);
} finally {
  conn.release();
  process.exit(0);
}
