import serverlessMysql from "serverless-mysql";

const db = serverlessMysql({
  config: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
});

export async function query<T = any>(sql: string, values?: any[]) {
  try {
    const results = await db.query(sql, values);
    return results as T;
  } finally {
    await db.end();
  }
}
