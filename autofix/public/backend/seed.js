import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function seedDatabase() {
  const connection = await pool.getConnection();
  try {
    // Insert brands
    await connection.query(`
      INSERT IGNORE INTO brand (brand_name) VALUES 
      ('Toyota'), ('Honda'), ('BMW'), ('Mercedes-Benz'), ('Audi'), ('Ford'), ('Chevrolet'), ('Nissan')
    `);

    // Insert colors
    await connection.query(`
      INSERT IGNORE INTO color (color_name) VALUES 
      ('Black'), ('White'), ('Silver'), ('Red'), ('Blue'), ('Gray')
    `);

    // Insert cars
    await connection.query(`
      INSERT IGNORE INTO car (brand_id, model, year, price, mileage, seats, transmission, fuel_type, description, image, color_id) VALUES
      (1, 'Camry', 2023, 28000, 5000, 5, 'Automatic', 'Petrol', 'Reliable sedan with excellent fuel efficiency', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 2),
      (1, 'Corolla', 2022, 22000, 8000, 5, 'Automatic', 'Petrol', 'Compact car perfect for city driving', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 1),
      (2, 'Civic', 2023, 26000, 4000, 5, 'Manual', 'Petrol', 'Sporty and fuel-efficient', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 3),
      (2, 'Accord', 2022, 32000, 6000, 5, 'Automatic', 'Petrol', 'Premium sedan with advanced features', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 4),
      (3, '3 Series', 2023, 45000, 3000, 5, 'Automatic', 'Petrol', 'Luxury sedan with performance', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 1),
      (3, 'X5', 2022, 65000, 8000, 7, 'Automatic', 'Petrol', 'Premium SUV with great comfort', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 3),
      (4, 'C-Class', 2023, 48000, 2000, 5, 'Automatic', 'Petrol', 'Elegant luxury sedan', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 2),
      (4, 'GLE', 2022, 72000, 5000, 7, 'Automatic', 'Petrol', 'Premium luxury SUV', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 6),
      (6, 'Mustang', 2023, 50000, 2000, 5, 'Automatic', 'Petrol', 'Iconic American muscle car', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 4),
      (6, 'F-150', 2022, 55000, 10000, 5, 'Automatic', 'Petrol', 'Powerful pickup truck', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 1),
      (7, 'Malibu', 2023, 32000, 4000, 5, 'Automatic', 'Petrol', 'Comfortable family sedan', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 3),
      (8, 'Altima', 2022, 29000, 7000, 5, 'Automatic', 'Petrol', 'Mid-size sedan with style', 'https://images.unsplash.com/photo-1552519507-da3effff991c?w=500', 2)
    `);

    console.log("✅ Database seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await connection.end();
    await pool.end();
  }
}

seedDatabase();
