import fs from "node:fs";
import path from "node:path";
import sql from "mssql";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const repoRoot = path.resolve(process.cwd(), "..");
loadEnvFile(path.join(process.cwd(), ".env.local"));
loadEnvFile(path.join(repoRoot, ".env"));

const server = process.env.DB_SERVER || "localhost";
const port = Number(process.env.DB_PORT || 1433);
const user = process.env.DB_USER || "sa";
const password = process.env.DB_PASSWORD;
const encrypt = process.env.DB_ENCRYPT === "true";
const trustServerCertificate = process.env.DB_TRUST_SERVER_CERTIFICATE !== "false";

if (!password) {
  console.error("ERROR: DB_PASSWORD is required to initialize MS SQL Server.");
  process.exit(1);
}

function splitBatches(sqlText) {
  return sqlText
    .split(/^\s*GO\s*$/gim)
    .map((b) => b.trim())
    .filter(Boolean);
}

async function runBatches(pool, batches, label) {
  console.log(`Running ${label} (${batches.length} batches)...`);
  for (let i = 0; i < batches.length; i++) {
    await pool.request().batch(batches[i]);
  }
}

async function main() {
  const pool = await sql.connect({
    server,
    port,
    user,
    password,
    database: "master",
    options: { encrypt, trustServerCertificate },
    connectionTimeout: 10000,
    requestTimeout: 30000,
  });

  try {
    const schemaSql = fs.readFileSync(
      path.join(repoRoot, "database", "01_schema.sql"),
      "utf8"
    );
    const seedSql = fs.readFileSync(
      path.join(repoRoot, "database", "02_seed_data.sql"),
      "utf8"
    );
    const queriesSql = fs.readFileSync(
      path.join(repoRoot, "database", "03_queries.sql"),
      "utf8"
    );

    await runBatches(pool, splitBatches(schemaSql), "01_schema.sql");
    await runBatches(pool, splitBatches(seedSql), "02_seed_data.sql");

    // Extract USE NexPathDB + CREATE OR ALTER VIEW / PROCEDURE / TRIGGER batches from 03_queries.sql
    const programObjects = splitBatches(queriesSql).filter((b) =>
      /CREATE\s+OR\s+ALTER\s+(VIEW|PROCEDURE|TRIGGER)\b/i.test(b)
    );
    if (programObjects.length > 0) {
      await runBatches(
        pool,
        ["USE NexPathDB;", ...programObjects],
        "03_queries.sql (Views, Stored Procedure, Trigger)"
      );
    }

    const counts = await pool.request().query(`
      USE NexPathDB;
      SELECT 'Departments' AS TableName, COUNT(*) AS TotalRows FROM dbo.Departments
      UNION ALL SELECT 'Students', COUNT(*) FROM dbo.Students
      UNION ALL SELECT 'Courses', COUNT(*) FROM dbo.Courses
      UNION ALL SELECT 'Student_Courses', COUNT(*) FROM dbo.Student_Courses
      UNION ALL SELECT 'Skills', COUNT(*) FROM dbo.Skills
      UNION ALL SELECT 'Student_Skills', COUNT(*) FROM dbo.Student_Skills
      UNION ALL SELECT 'Technologies', COUNT(*) FROM dbo.Technologies
      UNION ALL SELECT 'Student_Technologies', COUNT(*) FROM dbo.Student_Technologies
      UNION ALL SELECT 'Career_Paths', COUNT(*) FROM dbo.Career_Paths
      UNION ALL SELECT 'Career_Skill_Requirements', COUNT(*) FROM dbo.Career_Skill_Requirements
      UNION ALL SELECT 'Predictions', COUNT(*) FROM dbo.Predictions
      UNION ALL SELECT 'Learning_Resources', COUNT(*) FROM dbo.Learning_Resources;
    `);
    console.table(counts.recordset);
    console.log("NexPathDB initialized successfully!");
  } finally {
    await pool.close();
  }
}

main().catch((err) => {
  console.error("Failed to initialize NexPathDB:", err);
  process.exit(1);
});
