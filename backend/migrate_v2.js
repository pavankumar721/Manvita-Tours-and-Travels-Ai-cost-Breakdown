const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = require('./db');

async function runMigration() {
  console.log('Starting DB migration V2...');
  try {
    // Add columns to history table
    await pool.query(`
      ALTER TABLE history 
      ADD COLUMN IF NOT EXISTS tolls_count INTEGER,
      ADD COLUMN IF NOT EXISTS toll_charges INTEGER
    `);
    console.log('Updated history table columns successfully.');

    // Add columns to templates table
    await pool.query(`
      ALTER TABLE templates 
      ADD COLUMN IF NOT EXISTS tolls_count INTEGER,
      ADD COLUMN IF NOT EXISTS toll_charges INTEGER
    `);
    console.log('Updated templates table columns successfully.');

  } catch (err) {
    console.error('Migration V2 failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
    console.log('Migration V2 completed.');
  }
}

runMigration();
