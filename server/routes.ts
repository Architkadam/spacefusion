import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { getChatbotResponse, generateEventSummary } from "./openai";
import { insertEventSchema, insertBookingSchema, insertChatLogSchema } from "@shared/schema";
import multer from "multer";
import path from "path";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Event routes
  app.get('/api/events', async (req, res) => {
    try {
      const { type, location, approved = 'true' } = req.query;
      const events = await storage.getEvents({
        type: type as string,
        location: location as string,
        isApproved: approved === 'true',
        isActive: true
      });
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get('/api/events/past', async (req, res) => {
    try {
      const events = await storage.getPastEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching past events:", error);
      res.status(500).json({ message: "Failed to fetch past events" });
    }
  });

  app.get('/api/events/:id', async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  app.post('/api/events', isAuthenticated, upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'flyer', maxCount: 1 }
  ]), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventData = insertEventSchema.parse({
        ...req.body,
        organizerId: userId,
        price: parseFloat(req.body.price),
        capacity: parseInt(req.body.capacity),
        date: new Date(req.body.date)
      });

      // Handle file uploads
      if (req.files?.banner?.[0]) {
        eventData.bannerUrl = `/uploads/${req.files.banner[0].filename}`;
      }
      if (req.files?.flyer?.[0]) {
        eventData.flyerUrl = `/uploads/${req.files.flyer[0].filename}`;
      }

      const event = await storage.createEvent(eventData);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(400).json({ message: "Failed to create event", error: (error as Error).message });
    }
  });

  app.patch('/api/events/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const event = await storage.approveEvent(req.params.id);
      res.json(event);
    } catch (error) {
      console.error("Error approving event:", error);
      res.status(500).json({ message: "Failed to approve event" });
    }
  });

  app.delete('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      await storage.deleteEvent(req.params.id);
      res.json({ message: "Event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        userId,
        totalAmount: parseFloat(req.body.totalAmount)
      });

      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(400).json({ message: "Failed to create booking", error: (error as Error).message });
    }
  });

  app.get('/api/bookings/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.patch('/api/bookings/:id/payment', isAuthenticated, async (req, res) => {
    try {
      const { paymentStatus, paymentId } = req.body;
      const booking = await storage.updateBookingPayment(req.params.id, paymentStatus, paymentId);
      res.json(booking);
    } catch (error) {
      console.error("Error updating booking payment:", error);
      res.status(500).json({ message: "Failed to update payment" });
    }
  });

  // Chatbot routes
  app.post('/api/chat', isAuthenticated, async (req: any, res) => {
    try {
      const { message } = req.body;
      const userId = req.user.claims.sub;

      // Get current events for context
      const events = await storage.getEvents({ isApproved: true, isActive: true });
      const eventContext = await generateEventSummary(events.slice(0, 5));

      const response = await getChatbotResponse(message, eventContext);

      // Save chat log
      await storage.saveChatLog({
        userId,
        message,
        response
      });

      res.json({ response });
    } catch (error) {
      console.error("Error in chatbot:", error);
      res.status(500).json({ message: "Failed to get chat response" });
    }
  });

  // Admin routes
  app.get('/api/admin/events/pending', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const events = await storage.getEvents({ isApproved: false });
      res.json(events);
    } catch (error) {
      console.error("Error fetching pending events:", error);
      res.status(500).json({ message: "Failed to fetch pending events" });
    }
  });

  app.get('/api/admin/chats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const chats = await storage.getChatLogs();
      res.json(chats);
    } catch (error) {
      console.error("Error fetching chat logs:", error);
      res.status(500).json({ message: "Failed to fetch chat logs" });
    }
  });

  app.post('/api/admin/users/:id/make-admin', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const newAdmin = await storage.makeUserAdmin(req.params.id);
      res.json(newAdmin);
    } catch (error) {
      console.error("Error making user admin:", error);
      res.status(500).json({ message: "Failed to make user admin" });
    }
  });

  // Event memories routes
  app.post('/api/events/:id/memories', isAuthenticated, upload.single('media'), async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Media file is required" });
      }

      const memory = await storage.addEventMemory({
        eventId: req.params.id,
        mediaUrl: `/uploads/${req.file.filename}`,
        mediaType: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
        description: req.body.description || ''
      });

      res.status(201).json(memory);
    } catch (error) {
      console.error("Error adding event memory:", error);
      res.status(500).json({ message: "Failed to add event memory" });
    }
  });

  app.get('/api/events/:id/memories', async (req, res) => {
    try {
      const memories = await storage.getEventMemories(req.params.id);
      res.json(memories);
    } catch (error) {
      console.error("Error fetching event memories:", error);
      res.status(500).json({ message: "Failed to fetch event memories" });
    }
  });

  // About content routes
  app.get('/api/about', async (req, res) => {
    try {
      const content = await storage.getAboutContent();
      res.json(content);
    } catch (error) {
      console.error("Error fetching about content:", error);
      res.status(500).json({ message: "Failed to fetch about content" });
    }
  });

  app.put('/api/about', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const content = await storage.updateAboutContent(req.body);
      res.json(content);
    } catch (error) {
      console.error("Error updating about content:", error);
      res.status(500).json({ message: "Failed to update about content" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
