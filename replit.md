# SpaceFusion Event Management Platform

## Overview

SpaceFusion is a comprehensive event management platform that connects event organizers with attendees. The platform allows users to discover events by location and type, book passes, interact with an AI chatbot for event information, and provides administrative tools for managing events, payments, and content. The application supports multiple event types including house parties, concerts, shows, open mics, and comedy shows, with features like location-based filtering, user authentication, booking management, and administrative oversight.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with protected routes based on authentication status
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **Styling**: Tailwind CSS with custom space-themed color palette and gradients
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API structure with organized route handlers
- **Authentication**: Replit Auth integration with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **File Uploads**: Multer middleware for handling image uploads (banners, flyers)

### Data Storage Solutions
- **Database**: PostgreSQL with Neon Database as the serverless provider
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Management**: Centralized schema definitions in shared directory for consistency
- **Session Storage**: Database-backed session storage for authentication persistence

### Authentication and Authorization
- **Provider**: Replit Auth with OpenID Connect for secure authentication flow
- **Session Management**: Secure HTTP-only cookies with database session storage
- **Authorization Levels**: User, Admin, and Partner role-based access control
- **Protected Routes**: Server-side authentication middleware for API endpoints
- **Client-side Guards**: React hooks for authentication state management and route protection

### Key Features and Components
- **Event Management**: Full CRUD operations for events with approval workflow for user-submitted events
- **Location Services**: Geolocation integration for proximity-based event discovery
- **Booking System**: Event pass booking with capacity tracking and payment integration
- **AI Chatbot**: OpenAI GPT-4o integration for intelligent event assistance and information
- **File Management**: Image upload and storage for event banners and flyers
- **Admin Dashboard**: Administrative interface for event approval, user management, and analytics
- **Responsive Design**: Mobile-first approach with consistent space-themed visual design

### External Dependencies

- **Database**: Neon Database (PostgreSQL) for primary data storage
- **Authentication**: Replit Auth service for user authentication and session management
- **AI Services**: OpenAI API (GPT-4o model) for chatbot functionality and event assistance
- **Payment Processing**: Paytm integration for event pass purchases and payment handling
- **UI Framework**: Radix UI component library for accessible and customizable interface components
- **Styling**: Tailwind CSS for utility-first responsive design
- **File Storage**: Local file system with Multer for handling uploaded images and media files
- **Development Tools**: Vite for fast development server and optimized production builds