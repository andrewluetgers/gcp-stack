import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  AuthTypes,
  Connector,
  IpAddressTypes,
} from "@google-cloud/cloud-sql-connector";
import * as schema from "./schema";
import * as relations from "./relations";

type DbType = ReturnType<typeof drizzle<typeof schema & typeof relations>>;

let db: DbType;

export async function getDb(): Promise<DbType> {
  if (db) return db;

  const isProduction = process.env.NODE_ENV === "production";

  let pool: Pool;

  if (isProduction && process.env.DB_INSTANCE_CONNECTION_NAME) {
    // Cloud Run with Cloud SQL connector (IAM auth)
    const connector = new Connector();
    const clientOpts = await connector.getOptions({
      instanceConnectionName: process.env.DB_INSTANCE_CONNECTION_NAME!,
      ipType: IpAddressTypes.PRIVATE,
      authType: AuthTypes.IAM,
    });

    pool = new Pool({
      ...clientOpts,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
    });
  } else {
    // Local development
    pool = new Pool({
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "5432"),
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      database: process.env.DB_NAME || "wsi_cohort_builder",
      ssl: false,
    });
  }

  db = drizzle(pool, {
    schema: { ...schema, ...relations },
  });

  return db;
}

export { db };
