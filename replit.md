# Appointment Booking System

## Overview

This is a complete full-stack appointment booking application built for a small clinic following the 4-hour take-home challenge requirements. The system allows patients to register, view available appointment slots (9 AM - 5 PM in 30-minute intervals), and book appointments with double-booking prevention. Administrators can view all bookings through a comprehensive dashboard. The application features a modern React frontend with shadcn/ui components, Express.js backend with JWT authentication, and PostgreSQL database integration.

## Recent Changes (January 2025)

- ✅ **Complete Application Built**: Full end-to-end appointment booking system
- ✅ **Authentication System**: JWT-based auth with patient/admin roles
- ✅ **Database Integration**: PostgreSQL with Drizzle ORM, proper schema with relations
- ✅ **Double-booking Prevention**: Unique constraints and validation logic
- ✅ **Patient Dashboard**: View available slots, book appointments, view bookings
- ✅ **Admin Dashboard**: View all bookings with statistics and management features
- ✅ **Security Features**: Rate limiting, password hashing, CORS setup
- ✅ **UI/UX**: Modern responsive design with proper loading and error states
- ✅ **Test Users Seeded**: patient@example.com and admin@example.com with Passw0rd!
- ✅ **Application Successfully Running**: Live on Replit with functional workflows

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing with protected routes based on user roles
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Library**: shadcn/ui built on Radix UI primitives with Tailwind CSS for consistent, accessible components
- **Forms**: React Hook Form with Zod validation for robust form handling
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **API Design**: RESTful endpoints with proper HTTP status codes and error handling
- **Rate Limiting**: Express rate limiting to prevent abuse of authentication and API endpoints
- **Middleware**: Custom authentication and role-based access control middleware

### Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema**: Three main entities - users, slots, and bookings with proper foreign key relationships
- **Users**: Store user credentials, roles (patient/admin), and profile information
- **Slots**: Represent 30-minute appointment blocks between 9:00-17:00 with start/end timestamps
- **Bookings**: Link users to slots with unique constraints to prevent double-booking

### Authentication & Authorization
- **Strategy**: JWT tokens stored in localStorage with automatic token refresh handling
- **Roles**: Role-based access control (patient vs admin) with protected routes
- **Security**: Password hashing with bcrypt, rate limiting on auth endpoints, and secure token validation
- **Session Management**: Client-side token storage with automatic logout on token expiration

### API Structure
- **POST /api/register**: User registration with validation
- **POST /api/login**: Authentication returning JWT token and user role
- **GET /api/slots**: Fetch available slots for date range with query parameters
- **POST /api/book**: Book appointment slot with double-booking prevention
- **GET /api/my-bookings**: Patient's booking history
- **GET /api/all-bookings**: Admin view of all system bookings

## External Dependencies

### Core Framework Dependencies
- **React & TypeScript**: Frontend framework with type safety
- **Express.js**: Backend web framework for API development
- **Vite**: Build tool and development server with hot module replacement

### Database & ORM
- **@neondatabase/serverless**: Neon PostgreSQL serverless database client
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **drizzle-kit**: Database schema migration and management tools

### UI & Styling
- **@radix-ui/***: Accessible headless UI primitives for complex components
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Type-safe variant management for component styling
- **clsx & tailwind-merge**: Conditional class name utilities

### Authentication & Security
- **jsonwebtoken**: JWT token generation and verification
- **bcryptjs**: Password hashing and comparison
- **express-rate-limit**: Rate limiting middleware for API protection

### Form Handling & Validation
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Integration between react-hook-form and validation libraries
- **zod**: TypeScript-first schema validation
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### State Management & Data Fetching
- **@tanstack/react-query**: Server state management with caching and synchronization
- **wouter**: Lightweight routing library for React

### Development & Deployment
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error handling for Replit environment