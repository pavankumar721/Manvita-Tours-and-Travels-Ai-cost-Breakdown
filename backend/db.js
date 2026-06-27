const { Pool, types } = require("pg");

// Force pg to parse TIMESTAMP WITHOUT TIME ZONE (OID 1114) as UTC instead of local time
types.setTypeParser(1114, function(stringValue) {
  // Replace space with T and append Z to force UTC parsing
  return new Date(stringValue.replace(" ", "T") + "Z");
});

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

module.exports = pool;