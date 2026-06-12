import { app } from "./app.js";
import { openDb, initDb } from "./db.js";

const PORT = Number(process.env.PORT ?? 3001);

const db = openDb();
initDb(db);

app.listen(PORT, () => {
  console.log(`backend listening on http://localhost:${PORT}`);
});
