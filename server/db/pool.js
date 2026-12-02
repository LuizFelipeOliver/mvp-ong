import mysql from "mysql2/promise";
import { getConfig } from "../config/env.js";

let poolInstance = null;

export function getPool() {
  if (!poolInstance) {
    const { db } = getConfig();
    poolInstance = mysql.createPool({
      ...db,
      waitForConnections: true,
      connectionLimit: 10,
      charset: "utf8mb4",
      decimalNumbers: true,
      dateStrings: ["DATE"],
    });
  }
  return poolInstance;
}

export async function queryOne(sql, params = [], db = getPool()) {
  const [rows] = await db.execute(sql, params);
  return rows[0] ?? null;
}

export async function withTransaction(callback) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}
