import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createApp } from "./app.ts";
import { openDb, type Db } from "./db/index.ts";

export interface TestServer {
  db: Db;
  get<T>(path: string): Promise<{ status: number; body: T }>;
  close(): Promise<void>;
}

/** Starts the API on a random port against a fresh, seeded in-memory database. */
export async function startTestServer(): Promise<TestServer> {
  const db = openDb(":memory:");
  const server: Server = await new Promise((resolve) => {
    const s = createApp(db).listen(0, () => resolve(s));
  });
  const { port } = server.address() as AddressInfo;

  return {
    db,
    async get<T>(path: string) {
      const res = await fetch(`http://127.0.0.1:${port}${path}`);
      return { status: res.status, body: (await res.json()) as T };
    },
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
        db.close();
      }),
  };
}
