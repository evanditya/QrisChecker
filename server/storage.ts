import { 
  parish, qris, userPetugas, massSchedule, scanEvent,
  type Parish, type Qris, type UserPetugas, type MassSchedule, type ScanEvent,
  type InsertParish, type InsertQris, type InsertUserPetugas, type InsertMassSchedule, type InsertScanEvent
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Parish
  getParishByKeyId(keyId: string): Promise<Parish | undefined>;
  
  // QRIS
  getQrisByParishId(parishId: number): Promise<Qris[]>;
  getQrisById(id: string): Promise<Qris | undefined>;
  
  // User Petugas
  getUserPetugasByPinAlias(pinAlias: string): Promise<UserPetugas | undefined>;
  
  // Mass Schedule
  getMassScheduleByCode(scheduleCode: string): Promise<MassSchedule | undefined>;
  getMassSchedulesByParishId(parishId: number): Promise<MassSchedule[]>;
  
  // Scan Events
  createScanEvent(event: InsertScanEvent): Promise<ScanEvent>;
  getScanEventsByScheduleCode(scheduleCode: string, parishId: number): Promise<ScanEvent[]>;
}

export class DatabaseStorage implements IStorage {
  async getParishByKeyId(keyId: string): Promise<Parish | undefined> {
    const [result] = await db.select().from(parish).where(eq(parish.keyId, keyId));
    return result || undefined;
  }

  async getQrisByParishId(parishId: number): Promise<Qris[]> {
    return await db.select().from(qris).where(eq(qris.parishId, parishId));
  }

  async getQrisById(id: string): Promise<Qris | undefined> {
    const [result] = await db.select().from(qris).where(eq(qris.id, id));
    return result || undefined;
  }

  async getUserPetugasByPinAlias(pinAlias: string): Promise<UserPetugas | undefined> {
    const [result] = await db.select().from(userPetugas).where(eq(userPetugas.pinAlias, pinAlias));
    return result || undefined;
  }

  async getMassScheduleByCode(scheduleCode: string): Promise<MassSchedule | undefined> {
    const [result] = await db.select().from(massSchedule).where(eq(massSchedule.scheduleCode, scheduleCode));
    return result || undefined;
  }

  async getMassSchedulesByParishId(parishId: number): Promise<MassSchedule[]> {
    return await db.select().from(massSchedule).where(eq(massSchedule.parishId, parishId));
  }

  async createScanEvent(event: InsertScanEvent): Promise<ScanEvent> {
    const [result] = await db.insert(scanEvent).values(event).returning();
    return result;
  }

  async getScanEventsByScheduleCode(scheduleCode: string, parishId: number): Promise<ScanEvent[]> {
    return await db.select().from(scanEvent)
      .where(and(
        eq(scanEvent.scheduleCode, scheduleCode),
        eq(scanEvent.parishId, parishId)
      ));
  }
}

export const storage = new DatabaseStorage();
