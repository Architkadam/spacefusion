import {
  users,
  events,
  bookings,
  eventMemories,
  chatLogs,
  aboutContent,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type Booking,
  type InsertBooking,
  type EventMemory,
  type InsertEventMemory,
  type ChatLog,
  type InsertChatLog,
  type AboutContent,
  type InsertAboutContent,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  makeUserAdmin(userId: string): Promise<User>;
  
  // Event operations
  getEvents(filters?: { 
    type?: string, 
    location?: string, 
    isApproved?: boolean,
    isActive?: boolean,
    latitude?: number,
    longitude?: number,
    radius?: number 
  }): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  approveEvent(id: string): Promise<Event>;
  getPastEvents(): Promise<Event[]>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getUserBookings(userId: string): Promise<Booking[]>;
  getEventBookings(eventId: string): Promise<Booking[]>;
  updateBookingPayment(bookingId: string, paymentStatus: string, paymentId?: string): Promise<Booking>;
  
  // Event memories
  addEventMemory(memory: InsertEventMemory): Promise<EventMemory>;
  getEventMemories(eventId: string): Promise<EventMemory[]>;
  
  // Chat logs
  saveChatLog(chatLog: InsertChatLog): Promise<ChatLog>;
  getChatLogs(): Promise<ChatLog[]>;
  
  // About content
  getAboutContent(): Promise<AboutContent | undefined>;
  updateAboutContent(content: InsertAboutContent): Promise<AboutContent>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async makeUserAdmin(userId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isAdmin: true, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Event operations
  async getEvents(filters?: { 
    type?: string, 
    location?: string, 
    isApproved?: boolean,
    isActive?: boolean,
    latitude?: number,
    longitude?: number,
    radius?: number 
  }): Promise<Event[]> {
    const conditions = [];

    if (filters?.type) {
      conditions.push(eq(events.type, filters.type));
    }
    if (filters?.location) {
      conditions.push(sql`${events.location} ILIKE ${'%' + filters.location + '%'}`);
    }
    if (filters?.isApproved !== undefined) {
      conditions.push(eq(events.isApproved, filters.isApproved));
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(events.isActive, filters.isActive));
    }

    const result = conditions.length > 0 
      ? await db.select().from(events).where(and(...conditions)).orderBy(asc(events.date))
      : await db.select().from(events).orderBy(asc(events.date));
    
    return result;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event> {
    const [updatedEvent] = await db
      .update(events)
      .set({ ...event, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async approveEvent(id: string): Promise<Event> {
    const [approvedEvent] = await db
      .update(events)
      .set({ isApproved: true, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return approvedEvent;
  }

  async getPastEvents(): Promise<Event[]> {
    const result = await db
      .select()
      .from(events)
      .where(and(
        eq(events.isApproved, true),
        lte(events.date, new Date())
      ))
      .orderBy(desc(events.date));
    return result;
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const result = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));
    return result;
  }

  async getEventBookings(eventId: string): Promise<Booking[]> {
    const result = await db
      .select()
      .from(bookings)
      .where(eq(bookings.eventId, eventId));
    return result;
  }

  async updateBookingPayment(bookingId: string, paymentStatus: string, paymentId?: string): Promise<Booking> {
    const [updatedBooking] = await db
      .update(bookings)
      .set({ paymentStatus, paymentId })
      .where(eq(bookings.id, bookingId))
      .returning();
    return updatedBooking;
  }

  // Event memories
  async addEventMemory(memory: InsertEventMemory): Promise<EventMemory> {
    const [newMemory] = await db.insert(eventMemories).values(memory).returning();
    return newMemory;
  }

  async getEventMemories(eventId: string): Promise<EventMemory[]> {
    const result = await db
      .select()
      .from(eventMemories)
      .where(eq(eventMemories.eventId, eventId))
      .orderBy(desc(eventMemories.createdAt));
    return result;
  }

  // Chat logs
  async saveChatLog(chatLog: InsertChatLog): Promise<ChatLog> {
    const [newChatLog] = await db.insert(chatLogs).values(chatLog).returning();
    return newChatLog;
  }

  async getChatLogs(): Promise<ChatLog[]> {
    const result = await db
      .select()
      .from(chatLogs)
      .orderBy(desc(chatLogs.createdAt));
    return result;
  }

  // About content
  async getAboutContent(): Promise<AboutContent | undefined> {
    const [content] = await db.select().from(aboutContent).limit(1);
    return content;
  }

  async updateAboutContent(content: InsertAboutContent): Promise<AboutContent> {
    const existing = await this.getAboutContent();
    
    if (existing) {
      const [updated] = await db
        .update(aboutContent)
        .set({ ...content, updatedAt: new Date() })
        .where(eq(aboutContent.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(aboutContent).values(content).returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
