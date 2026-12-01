import { createApp } from "./app.ts";
import { openDb } from "./db/index.ts";

const PORT = Number(process.env.PORT ?? 3001);

const app = createApp(openDb());
app.listen(PORT, () => {
  console.log(`Batchy API listening on http://localhost:${PORT}`);
});
