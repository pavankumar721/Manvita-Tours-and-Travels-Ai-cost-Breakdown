const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = require('./db');

async function runMigration() {
  console.log('Starting DB migration for Tone Column...');
  try {
    await pool.query(`
      ALTER TABLE history 
      ADD COLUMN IF NOT EXISTS tone VARCHAR(50) DEFAULT 'male';
    `);
    console.log('Added tone column to history table successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
    console.log('Migration completed.');
  }
}

runMigration();
