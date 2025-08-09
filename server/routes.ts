import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { loginSchema, registerSchema } from "@shared/schema";
import { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: { error: { code: "RATE_LIMIT", message: "Too many authentication attempts" } }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: { code: "RATE_LIMIT", message: "Too many requests" } }
});

interface AuthRequest extends Request {
  user?: any;
}

// Auth middleware
const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "No token provided" } });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: { code: "INVALID_TOKEN", message: "Invalid token" } });
  }
};

const requireRole = (role: string) => (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== role) {
    return res.status(403).json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize data
  await storage.initializeSlots();
  await storage.seedAdminUser();

  // Apply rate limiting
  app.use('/api/register', authLimiter);
  app.use('/api/login', authLimiter);
  app.use('/api', apiLimiter);

  // Register endpoint
  app.post('/api/register', async (req: Request, res: Response) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ 
          error: { code: "USER_EXISTS", message: "User with this email already exists" } 
        });
      }

      const user = await storage.createUser(validatedData);
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

      res.status(201).json({ token, role: user.role, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      console.error('Register error:', error);
      res.status(400).json({ 
        error: { code: "VALIDATION_ERROR", message: "Invalid input data" } 
      });
    }
  });

  // Login endpoint
  app.post('/api/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ 
          error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } 
        });
      }

      const isValidPassword = await storage.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ 
          error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } 
        });
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

      res.json({ token, role: user.role, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      console.error('Login error:', error);
      res.status(400).json({ 
        error: { code: "VALIDATION_ERROR", message: "Invalid input data" } 
      });
    }
  });

  // Get available slots
  app.get('/api/slots', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { from, to } = req.query;
      
      if (!from || !to) {
        return res.status(400).json({ 
          error: { code: "MISSING_PARAMS", message: "from and to parameters are required" } 
        });
      }

      const fromDate = new Date(from as string);
      const toDate = new Date(to as string);
      
      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        return res.status(400).json({ 
          error: { code: "INVALID_DATE", message: "Invalid date format" } 
        });
      }

      const slots = await storage.getAvailableSlots(fromDate, toDate);
      res.json(slots);
    } catch (error) {
      console.error('Get slots error:', error);
      res.status(500).json({ 
        error: { code: "SERVER_ERROR", message: "Failed to retrieve slots" } 
      });
    }
  });

  // Book a slot
  app.post('/api/book', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { slotId } = req.body;
      
      if (!slotId) {
        return res.status(400).json({ 
          error: { code: "MISSING_SLOT_ID", message: "slotId is required" } 
        });
      }

      // Check if slot is already booked
      const existingBooking = await storage.getBookingBySlotId(slotId);
      if (existingBooking) {
        return res.status(409).json({ 
          error: { code: "SLOT_TAKEN", message: "This slot is already booked" } 
        });
      }

      const booking = await storage.createBooking({
        userId: req.user.id,
        slotId: slotId,
      });

      res.status(201).json(booking);
    } catch (error) {
      console.error('Book slot error:', error);
      
      // Handle unique constraint violation
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
        return res.status(409).json({ 
          error: { code: "SLOT_TAKEN", message: "This slot is already booked" } 
        });
      }
      
      res.status(500).json({ 
        error: { code: "SERVER_ERROR", message: "Failed to book slot" } 
      });
    }
  });

  // Get user's bookings (patient only)
  app.get('/api/my-bookings', requireAuth, requireRole('patient'), async (req: AuthRequest, res: Response) => {
    try {
      const bookings = await storage.getUserBookings(req.user.id);
      res.json(bookings);
    } catch (error) {
      console.error('Get user bookings error:', error);
      res.status(500).json({ 
        error: { code: "SERVER_ERROR", message: "Failed to retrieve bookings" } 
      });
    }
  });

  // Get all bookings (admin only)
  app.get('/api/all-bookings', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) {
      console.error('Get all bookings error:', error);
      res.status(500).json({ 
        error: { code: "SERVER_ERROR", message: "Failed to retrieve all bookings" } 
      });
    }
  });

  // Get current user info
  app.get('/api/me', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ 
          error: { code: "USER_NOT_FOUND", message: "User not found" } 
        });
      }

      res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) {
      console.error('Get user info error:', error);
      res.status(500).json({ 
        error: { code: "SERVER_ERROR", message: "Failed to get user info" } 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
