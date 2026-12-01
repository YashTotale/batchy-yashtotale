// Deletes the local database and re-creates it from seed/. Run with `npm run db:reset`.
import { rmSync } from "node:fs";
import { DEFAULT_DB_PATH, openDb } from "./index.ts";

rmSync(DEFAULT_DB_PATH, { force: true });
openDb().close();
console.log(`Reset ${DEFAULT_DB_PATH} from seed data.`);
