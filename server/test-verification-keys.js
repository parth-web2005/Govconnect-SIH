import mysql from "mysql2/promise";

async function testKeys() {
  const conn = await mysql.createConnection({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "naman",
    database: "sarvjan_saathi",
  });

  console.log("Connected to MySQL 'sarvjan_saathi' database.\n");

  const testQueries = [
    { label: "1. Unique Verification Key", key: "VKEY-DOM-2026-89421" },
    { label: "2. Unique Document ID", key: "DOC-INC-2026-31940" },
    { label: "3. Unique SHA-256 Hash", key: "SHA256:3a7c8e9b012f4d6e8a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7" },
    { label: "4. Unique Digital Signature Serial", key: "IN-GOV-2024-0091823" },
  ];

  for (const t of testQueries) {
    const [rows] = await conn.query(
      `SELECT verification_key, document_id, holder_name, document_type, issuing_authority, verification_status, scan_count
       FROM document_verification_registry
       WHERE LOWER(verification_key) = ?
          OR LOWER(document_id) = ?
          OR LOWER(sha256_hash) = ?
          OR LOWER(qr_code_hash) = ?
          OR LOWER(digital_signature_serial) = ?;`,
      [t.key.toLowerCase(), t.key.toLowerCase(), t.key.toLowerCase(), t.key.toLowerCase(), t.key.toLowerCase()]
    );

    console.log(`[TEST ${t.label}] Query: "${t.key}"`);
    if (rows.length > 0) {
      console.log(`  -> MATCH FOUND! Document: ${rows[0].document_type}, Holder: ${rows[0].holder_name}, Status: ${rows[0].verification_status}, Scans: ${rows[0].scan_count}\n`);
    } else {
      console.log(`  -> NO MATCH\n`);
    }
  }

  await conn.end();
}

testKeys().catch(console.error);
