import { pgTable, serial, text, integer, real, timestamp, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Parish (Church)
export const parish = pgTable("parish", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  publicKeyB64: text("public_key_b64").notNull(),
  keyId: text("key_id").notNull().unique(),
});

export const insertParishSchema = createInsertSchema(parish).omit({ id: true });
export type InsertParish = z.infer<typeof insertParishSchema>;
export type Parish = typeof parish.$inferSelect;

// QRIS codes
export const qris = pgTable("qris", {
  id: text("id").primaryKey(), // e.g., "QRKJ-ALTAR-01"
  parishId: integer("parish_id").notNull().references(() => parish.id),
  locationLabel: text("location_label").notNull(),
  midOrProxy: text("mid_or_proxy").notNull(),
  merchantNameRef: text("merchant_name_ref").notNull(),
  merchantCityRef: text("merchant_city_ref").notNull(),
  isActive: integer("is_active").notNull().default(1), // 0 or 1
});

export const insertQrisSchema = createInsertSchema(qris);
export type InsertQris = z.infer<typeof insertQrisSchema>;
export type Qris = typeof qris.$inferSelect;

// Officers (Petugas)
export const userPetugas = pgTable("user_petugas", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  pinAlias: text("pin_alias").notNull().unique(), // HMAC hash of PIN
  pinHmacHash: text("pin_hmac_hash").notNull(),
  parishId: integer("parish_id").notNull().references(() => parish.id),
  isActive: integer("is_active").notNull().default(1),
});

export const insertUserPetugasSchema = createInsertSchema(userPetugas).omit({ id: true });
export type InsertUserPetugas = z.infer<typeof insertUserPetugasSchema>;
export type UserPetugas = typeof userPetugas.$inferSelect;

// Mass schedules
export const massSchedule = pgTable("mass_schedule", {
  id: serial("id").primaryKey(),
  parishId: integer("parish_id").notNull().references(() => parish.id),
  title: text("title").notNull(), // e.g., "Sabtu, 17:00 WIB"
  scheduleCode: text("schedule_code").notNull().unique(), // e.g., "sat-17"
  startAt: text("start_at"), // ISO 8601 timestamp
  recurrenceRule: text("recurrence_rule"), // e.g., "WEEKLY:SATURDAY@17:00"
  targetQris: integer("target_qris").notNull(), // Number of QRIS to check
});

export const insertMassScheduleSchema = createInsertSchema(massSchedule).omit({ id: true });
export type InsertMassSchedule = z.infer<typeof insertMassScheduleSchema>;
export type MassSchedule = typeof massSchedule.$inferSelect;

// Scan events
export const scanEvent = pgTable("scan_event", {
  id: serial("id").primaryKey(),
  parishId: integer("parish_id").notNull().references(() => parish.id),
  qrisId: text("qris_id").notNull().references(() => qris.id),
  scheduleId: integer("schedule_id").references(() => massSchedule.id),
  scheduleCode: text("schedule_code"), // Denormalized for quick filtering
  pinAlias: text("pin_alias").notNull(),
  status: text("status").notNull(), // MATCH / MISMATCH / ERROR
  geoLat: real("geo_lat"),
  geoLng: real("geo_lng"),
  photoUrl: text("photo_url"),
  deviceInfo: text("device_info"),
  reason: text("reason"),
  tsClient: integer("ts_client").notNull(),
  tsServer: timestamp("ts_server").notNull().defaultNow(),
});

export const insertScanEventSchema = createInsertSchema(scanEvent).omit({ 
  id: true, 
  tsServer: true 
});
export type InsertScanEvent = z.infer<typeof insertScanEventSchema>;
export type ScanEvent = typeof scanEvent.$inferSelect;
