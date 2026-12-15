import sql, { type ConnectionPool, type config as SqlConfig } from "mssql";
import type { DbStatus } from "@/lib/types";

interface MssqlState {
  pool: ConnectionPool | null;
  connecting: Promise<ConnectionPool | null> | null;
  lastError: string | undefined;
  lastCheckedAt: number;
}

const globalForMssql = globalThis as unknown as {
  __nexpathMssql?: MssqlState;
};

function getState(): MssqlState {
  if (!globalForMssql.__nexpathMssql) {
    globalForMssql.__nexpathMssql = {
      pool: null,
      connecting: null,
      lastError: undefined,
      lastCheckedAt: 0,
    };
  }
  return globalForMssql.__nexpathMssql;
}

export function getSqlConfig(): SqlConfig {
  return {
    server: process.env.DB_SERVER || "localhost",
    port: Number(process.env.DB_PORT || 1433),
    database: process.env.DB_NAME || "NexPathDB",
    user: process.env.DB_USER || "sa",
    password: process.env.DB_PASSWORD || "",
    options: {
      encrypt: process.env.DB_ENCRYPT === "true",
      trustServerCertificate:
        process.env.DB_TRUST_SERVER_CERTIFICATE !== "false",
    },
    connectionTimeout: 3000,
    requestTimeout: 10000,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };
}

export function isDemoModeForced(): boolean {
  if (process.env.DB_MODE === "demo") return true;
  if (!process.env.DB_PASSWORD && process.env.DB_MODE !== "mssql") {
    return true;
  }
  return false;
}

export async function tryGetPool(): Promise<ConnectionPool | null> {
  const state = getState();
  if (isDemoModeForced()) {
    state.lastError =
      process.env.DB_MODE === "demo"
        ? "DB_MODE=demo configured"
        : "DB_PASSWORD not set; using seeded 12-table demo store";
    return null;
  }

  if (state.pool && state.pool.connected) {
    return state.pool;
  }

  // Avoid hammering an offline SQL Server on every request (15s retry cooldown)
  if (!state.pool && Date.now() - state.lastCheckedAt < 15000 && state.lastError) {
    return null;
  }

  if (state.connecting) {
    return state.connecting;
  }

  state.connecting = (async () => {
    try {
      const cfg = getSqlConfig();
      const pool = new sql.ConnectionPool(cfg);
      pool.on("error", (err) => {
        state.lastError = err.message;
        state.pool = null;
      });
      await pool.connect();
      state.pool = pool;
      state.lastError = undefined;
      state.lastCheckedAt = Date.now();
      return pool;
    } catch (err) {
      state.pool = null;
      state.lastError = err instanceof Error ? err.message : String(err);
      state.lastCheckedAt = Date.now();
      return null;
    } finally {
      state.connecting = null;
    }
  })();

  return state.connecting;
}

export function getDbStatusSnapshot(connected: boolean): DbStatus {
  const state = getState();
  const cfg = getSqlConfig();
  return {
    mode: connected ? "mssql" : "demo",
    connected,
    server: `${cfg.server}:${cfg.port}`,
    database: cfg.database ?? "NexPathDB",
    reason: connected ? undefined : state.lastError,
  };
}

export { sql };
