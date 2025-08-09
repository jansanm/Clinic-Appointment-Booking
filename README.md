# MediBook - Appointment Booking System

A full-stack appointment booking application built for small clinics. Patients can register, view available slots, and book appointments while admins can manage all bookings through a comprehensive dashboard.

## 🚀 Live Application

- **Frontend URL**: [Running on Replit](https://replit.com/@your-username/project-name)
- **API URL**: Same as frontend (full-stack deployment)

## 🔐 Test Credentials

- **Patient**: `patient@example.com` / `Passw0rd!`
- **Admin**: `admin@example.com` / `Passw0rd!`

## 🏗️ Tech Stack

**Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
**Backend**: Node.js + Express.js + JWT Authentication
**Database**: PostgreSQL + Drizzle ORM
**Deployment**: Replit (full-stack on single domain)

### Architecture Decisions

- **Single Domain Deployment**: Frontend and backend served from same port for simplicity and cost-effectiveness
- **JWT Authentication**: Stateless auth with role-based access control (patient vs admin)
- **Database-First Design**: PostgreSQL with proper foreign keys and unique constraints for data integrity
- **Component Library**: shadcn/ui for consistent, accessible UI components
- **Real-time Validation**: Zod schemas shared between frontend and backend

## 🛠️ Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL database

### Setup

1. **Clone and install**:
   ```bash
   git clone <your-repo-url>
   cd appointment-booking
   npm install
   ```

2. **Environment Variables**:
   ```bash
   DATABASE_URL=postgresql://username:password@localhost:5432/appointments
   JWT_SECRET=your-secret-key
   ```

3. **Database Setup**:
   ```bash
   npm run db:push
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

Application runs on `http://localhost:5000`

## 🚀 Deployment Steps (Replit)

1. **Create New Repl**: Import from GitHub repository
2. **Add Environment Variables**:
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: Random secure string
3. **Install Dependencies**: `npm install`
4. **Setup Database**: `npm run db:push`
5. **Run Application**: `npm run dev`

The application auto-deploys when you run it in Replit and is accessible via the provided URL.

## 📡 API Testing

### Quick Verification Commands

```bash
# Register a new patient
curl -X POST https://your-replit-url.replit.app/api/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User", "email": "test@example.com", "password": "Password123!"}'

# Login
curl -X POST https://your-replit-url.replit.app/api/login \
  -H "Content-Type: application/json" \
  -d '{"email": "patient@example.com", "password": "Passw0rd!"}'

# Get available slots (replace TOKEN with login response)
curl -X GET "https://your-replit-url.replit.app/api/slots?from=2025-01-09&to=2025-01-16" \
  -H "Authorization: Bearer TOKEN"

# Book a slot (replace SLOT_ID and TOKEN)
curl -X POST https://your-replit-url.replit.app/api/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"slotId": "SLOT_ID"}'

# Get my bookings
curl -X GET https://your-replit-url.replit.app/api/my-bookings \
  -H "Authorization: Bearer TOKEN"

# Admin: Get all bookings
curl -X GET https://your-replit-url.replit.app/api/all-bookings \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 🏛️ Architecture Notes

### Folder Structure
```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # shadcn/ui components
│   │   ├── pages/       # Route components
│   │   ├── lib/         # Utilities and API clients
│   │   └── hooks/       # Custom React hooks
├── server/              # Express.js backend
│   ├── routes.ts        # API route definitions
│   ├── storage.ts       # Database abstraction layer
│   └── db.ts           # Database connection
├── shared/              # Shared TypeScript types and schemas
└── drizzle/            # Database migrations
```

### Authentication & Authorization
- **JWT Tokens**: Stateless authentication with 24h expiration
- **Role-based Access**: Patient and Admin roles with route protection
- **Password Security**: bcrypt hashing with salt rounds
- **Rate Limiting**: Express rate limiter on auth endpoints

### Database Design
- **Users**: Store credentials and roles with unique email constraint
- **Slots**: 30-minute appointment blocks (9:00 AM - 5:00 PM)
- **Bookings**: Link users to slots with unique slot constraint (prevents double-booking)

### Concurrency & Double-booking Prevention
- **Database Constraints**: Unique index on bookings.slot_id
- **API Validation**: Server-side checks before database insertion
- **Error Handling**: Graceful handling of constraint violations with user-friendly messages

### Error Handling Strategy
- **Structured Errors**: Consistent JSON error format: `{error: {code, message}}`
- **HTTP Status Codes**: Proper REST API status codes
- **Client Validation**: Zod schema validation on both client and server
- **UI Feedback**: Toast notifications for user actions

## 🧪 Testing

### Manual Test Flow
1. Register new patient account
2. Login and view available slots
3. Book an appointment slot
4. Verify booking appears in "My Bookings"
5. Try to book the same slot with different user (should fail)
6. Login as admin and verify booking appears in admin dashboard

### Database Verification
```sql
-- Check users
SELECT * FROM users;

-- Check available slots
SELECT * FROM slots WHERE id NOT IN (SELECT slot_id FROM bookings);

-- Check all bookings with details
SELECT u.name, u.email, s.start_at, s.end_at 
FROM bookings b 
JOIN users u ON b.user_id = u.id 
JOIN slots s ON b.slot_id = s.id;
```

## ⚠️ Known Limitations

1. **Time Zone**: Server uses local/UTC time - production should implement proper timezone handling
2. **Slot Generation**: Currently seeds 7 days on server start - should implement dynamic generation
3. **No Cancellation**: Users cannot cancel bookings (feature not in requirements)
4. **No Email Notifications**: Booking confirmations are UI-only
5. **Basic Rate Limiting**: Simple IP-based limiting - production needs user-based limits

## 🔮 Next Steps (2+ Hours)

1. **Email Notifications**: Send booking confirmations and reminders
2. **Cancellation System**: Allow users to cancel bookings with policies
3. **Calendar Integration**: Export to Google Calendar, Outlook, etc.
4. **Advanced Admin Features**: Bulk slot management, reporting dashboard
5. **Mobile App**: React Native version for better mobile experience
6. **Payment Integration**: Stripe integration for appointment fees
7. **Real-time Updates**: WebSocket notifications for booking changes

## 📋 Submission Checklist

- ✅ **Frontend URL**: Live on Replit
- ✅ **API URL**: Same domain as frontend
- ✅ **Patient Credentials**: patient@example.com / Passw0rd!
- ✅ **Admin Credentials**: admin@example.com / Passw0rd!
- ✅ **Public Repository**: Available on GitHub
- ✅ **Local Setup**: README instructions verified
- ✅ **API Testing**: cURL commands provided
- ✅ **Architecture Documentation**: Complete breakdown included

---

Built with ❤️ for the Full-Stack Take-Home Challenge