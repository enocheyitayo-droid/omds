import { readFileSync } from "fs";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const listings = JSON.parse(readFileSync("./seed-listings.json", "utf-8"));

async function seedDatabase() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    console.log("Starting database seeding...");

    for (const listing of listings) {
      const imagesJson = JSON.stringify(listing.images);
      
      const query = `
        INSERT INTO listings 
        (address, city, province, postalCode, price, bedrooms, bathrooms, squareFeet, description, availability, images)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await connection.execute(query, [
        listing.address,
        listing.city,
        listing.province,
        listing.postalCode,
        listing.price,
        listing.bedrooms,
        listing.bathrooms,
        listing.squareFeet,
        listing.description,
        listing.availability,
        imagesJson,
      ]);

      console.log(`✓ Added: ${listing.address}, ${listing.city}`);
    }

    console.log(`\n✅ Successfully seeded ${listings.length} listings!`);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await connection.end();
  }
}

seedDatabase();
