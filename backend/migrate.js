const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = require('./db');

async function runMigration() {
  console.log('Starting DB migration...');
  try {
    // Add columns to history table
    await pool.query(`
      ALTER TABLE history 
      ADD COLUMN IF NOT EXISTS distance INTEGER,
      ADD COLUMN IF NOT EXISTS from_city TEXT,
      ADD COLUMN IF NOT EXISTS to_city TEXT
    `);
    console.log('Updated history table columns successfully.');

    // Add columns to templates table
    await pool.query(`
      ALTER TABLE templates 
      ADD COLUMN IF NOT EXISTS distance INTEGER,
      ADD COLUMN IF NOT EXISTS from_city TEXT,
      ADD COLUMN IF NOT EXISTS to_city TEXT
    `);
    console.log('Updated templates table columns successfully.');

  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
    console.log('Migration completed.');
  }
}

runMigration();
