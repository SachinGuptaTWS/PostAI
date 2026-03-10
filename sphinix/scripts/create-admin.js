const { neon } = require("@neondatabase/serverless");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: ".env.local" });

async function createAdmin() {
  const sql = neon(process.env.DATABASE_URL);
  const hash = await bcrypt.hash("Admin@123", 12);

  const result = await sql`
    INSERT INTO users (name, email, password, role, is_suspended)
    VALUES ('Admin', 'admin@sphinix.com', ${hash}, 'admin', false)
    ON CONFLICT (email) DO UPDATE SET role = 'admin', password = ${hash}
    RETURNING id, name, email, role
  `;

  console.log("Admin user ready:");
  console.log("  Email   :", result[0].email);
  console.log("  Password: Admin@123");
  console.log("  Role    :", result[0].role);
  console.log("  ID      :", result[0].id);
}

createAdmin().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
