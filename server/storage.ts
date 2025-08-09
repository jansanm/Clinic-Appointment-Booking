import { users, slots, bookings, type User, type InsertUser, type Slot, type InsertSlot, type Booking, type InsertBooking, type BookingWithDetails } from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyPassword(password: string, hash: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
  
  // Slot operations
  createSlot(slot: InsertSlot): Promise<Slot>;
  getAvailableSlots(fromDate: Date, toDate: Date): Promise<Slot[]>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getUserBookings(userId: string): Promise<BookingWithDetails[]>;
  getAllBookings(): Promise<BookingWithDetails[]>;
  getBookingBySlotId(slotId: string): Promise<Booking | undefined>;
  
  // Utility
  initializeSlots(): Promise<void>;
  seedAdminUser(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await this.hashPassword(insertUser.password);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async createSlot(slot: InsertSlot): Promise<Slot> {
    const [newSlot] = await db.insert(slots).values(slot).returning();
    return newSlot;
  }

  async getAvailableSlots(fromDate: Date, toDate: Date): Promise<Slot[]> {
    // Get all slots in the date range that don't have bookings
    const availableSlots = await db
      .select({
        id: slots.id,
        startAt: slots.startAt,
        endAt: slots.endAt,
        createdAt: slots.createdAt,
      })
      .from(slots)
      .leftJoin(bookings, eq(slots.id, bookings.slotId))
      .where(
        and(
          gte(slots.startAt, fromDate),
          lte(slots.endAt, toDate),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          eq(bookings.slotId, null as any) // No booking exists
        )
      )
      .orderBy(slots.startAt);

    return availableSlots as Slot[];
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getUserBookings(userId: string): Promise<BookingWithDetails[]> {
    const userBookings = await db
      .select()
      .from(bookings)
      .innerJoin(users, eq(bookings.userId, users.id))
      .innerJoin(slots, eq(bookings.slotId, slots.id))
      .where(eq(bookings.userId, userId))
      .orderBy(desc(slots.startAt));

    return userBookings.map(row => ({
      ...row.bookings,
      user: row.users,
      slot: row.slots,
    }));
  }

  async getAllBookings(): Promise<BookingWithDetails[]> {
    const allBookings = await db
      .select()
      .from(bookings)
      .innerJoin(users, eq(bookings.userId, users.id))
      .innerJoin(slots, eq(bookings.slotId, slots.id))
      .orderBy(desc(slots.startAt));

    return allBookings.map(row => ({
      ...row.bookings,
      user: row.users,
      slot: row.slots,
    }));
  }

  async getBookingBySlotId(slotId: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.slotId, slotId));
    return booking || undefined;
  }

  async initializeSlots(): Promise<void> {
    // Generate slots for the next 7 days, 9:00 AM - 5:00 PM, 30-minute intervals
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0); // Start of today
    
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + dayOffset);
      
      // Generate slots from 9:00 AM to 4:30 PM (last slot ends at 5:00 PM)
      for (let hour = 9; hour < 17; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const slotStart = new Date(currentDate);
          slotStart.setHours(hour, minute, 0, 0);
          
          const slotEnd = new Date(slotStart);
          slotEnd.setMinutes(slotStart.getMinutes() + 30);
          
          // Check if slot already exists
          const existingSlots = await db
            .select()
            .from(slots)
            .where(eq(slots.startAt, slotStart));
          
          if (existingSlots.length === 0) {
            await this.createSlot({
              startAt: slotStart,
              endAt: slotEnd,
            });
          }
        }
      }
    }
  }

  async seedAdminUser(): Promise<void> {
    const adminEmail = "admin@example.com";
    const existingAdmin = await this.getUserByEmail(adminEmail);
    
    if (!existingAdmin) {
      await this.createUser({
        name: "Admin User",
        email: adminEmail,
        password: "Passw0rd!",
        role: "admin",
      });
    }

    // Also seed a test patient
    const patientEmail = "patient@example.com";
    const existingPatient = await this.getUserByEmail(patientEmail);
    
    if (!existingPatient) {
      await this.createUser({
        name: "Test Patient",
        email: patientEmail,
        password: "Passw0rd!",
        role: "patient",
      });
    }
  }
}

export const storage = new DatabaseStorage();
