import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { companies, users, subscriptions } from "./schema.js";

const url = process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/attedance";
const client = postgres(url);
const db = drizzle(client);

const companyId = "seed-company-1";
const adminId = "seed-admin-1";
const emp1Id = "seed-emp-1";
const emp2Id = "seed-emp-2";

await db.insert(companies).values({
  id: companyId,
  name: "PT Demo Attedance",
  address: "Jl. Contoh No. 1, Jakarta",
  lat: -6.2088,
  lng: 106.8456,
  radiusM: 150,
  scheduleIn: "09:00",
  scheduleOut: "17:00",
  graceMinutes: 15,
}).onConflictDoNothing();

const hash = await Bun.password.hash("password123");
await db.insert(users).values([
  { id: adminId, companyId, email: "admin@demo.test", passwordHash: hash, name: "Admin Demo", role: "admin", status: "active" },
  { id: emp1Id, companyId, email: "budi@demo.test", passwordHash: hash, name: "Budi", role: "employee", status: "active" },
  { id: emp2Id, companyId, email: "siti@demo.test", passwordHash: hash, name: "Siti", role: "employee", status: "active" },
]).onConflictDoNothing();

await db.insert(subscriptions).values({
  id: "seed-sub-1",
  companyId,
  status: "trialing",
  trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  plan: "starter",
}).onConflictDoNothing();

console.log("seed done");
await client.end();
