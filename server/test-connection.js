import mysql from "mysql2/promise";

async function test() {
  try {
    const conn = await mysql.createConnection({
      host: "localhost",
      port: 3306,
      user: "root",
      password: "naman",
      connectTimeout: 5000,
    });
    console.log("SUCCESS: Connected to MySQL as root with password 'naman'!");
    const [res] = await conn.query("SELECT VERSION() as version, CURRENT_USER() as user;");
    console.log("MySQL Details:", res[0]);
    await conn.end();
  } catch (err) {
    console.error("FAILED to connect with password 'naman':", err.message);
  }
}

test();
