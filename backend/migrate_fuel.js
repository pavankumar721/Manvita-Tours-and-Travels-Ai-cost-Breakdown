const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = require('./db');

async function runMigration() {
  console.log('Starting DB migration for Fuel Calculation (mileage, fuel_price)...');
  try {
    // Add columns to history table
    await pool.query(`
      ALTER TABLE history 
      ADD COLUMN IF NOT EXISTS mileage NUMERIC DEFAULT 12.0,
      ADD COLUMN IF NOT EXISTS fuel_price NUMERIC DEFAULT 100.0
    `);
    console.log('Updated history table columns successfully.');

    // Add columns to templates table
    await pool.query(`
      ALTER TABLE templates 
      ADD COLUMN IF NOT EXISTS mileage NUMERIC DEFAULT 12.0,
      ADD COLUMN IF NOT EXISTS fuel_price NUMERIC DEFAULT 100.0
    `);
    console.log('Updated templates table columns successfully.');

  } catch (err) {
    console.error('Fuel Migration failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
    console.log('Fuel Migration completed.');
  }
}

runMigration();
