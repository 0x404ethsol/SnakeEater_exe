# Overview

SNAKE EYES // ZOMBIE TRACKER is a Metal Gear Solid-themed web application that analyzes X/Twitter accounts for signs of being "zombie accounts" - dormant accounts that have been compromised and repurposed for spam or scams. The application features a retro codec-style interface with CRT scanline effects, background music, and AI-powered account analysis using Grok.

The app uses a modern full-stack architecture with React frontend, Express backend, and AI integration for account analysis. It's built as a single-page application with a tactical espionage aesthetic inspired by the Metal Gear Solid franchise.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React 18 with TypeScript and Vite
- **UI Library**: Shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS v4 with custom MGS-themed color palette
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state
- **Animations**: Framer Motion for smooth transitions and effects

**Design Decisions**:
- Single-page application pattern for fast user experience
- Component-based architecture using shadcn/ui for consistent, accessible UI components
- Custom theme system with MGS-specific colors (teal/green palette, dark backgrounds)
- CRT scanline overlay effect for retro aesthetic
- Typewriter-style dialogue system for immersive experience

## Backend Architecture

**Framework**: Express.js with TypeScript
- **Build System**: ESBuild for fast server bundling, Vite for client bundling
- **Runtime**: Node.js with ES modules
- **API Design**: RESTful endpoint for account scanning

**Key Design Choices**:
- Development uses tsx for TypeScript execution, production uses bundled CommonJS
- Server-side rendering of static files after build
- Hot module replacement (HMR) in development via Vite middleware
- Security-first approach with Helmet.js for security headers
- Rate limiting capabilities (express-rate-limit installed)

**Server Structure**:
- Single `/api/scan` POST endpoint for account analysis
- Input validation using Zod schemas
- In-memory storage abstraction pattern (MemStorage) for future database integration
- Separate static file serving module

## Data Storage

**Current Implementation**: In-memory storage (MemStorage)
- User data stored in Map structure
- Interface-based storage pattern (IStorage) for easy swapping

**Database Configuration**: 
- Drizzle ORM configured for PostgreSQL
- Connection via Neon serverless driver (@neondatabase/serverless)
- Schema defined in `shared/schema.ts` with users table
- Migration folder structure ready (`./migrations`)
- Database URL expected via environment variable

**Design Rationale**:
- Storage abstraction allows switching from in-memory to PostgreSQL without changing business logic
- Drizzle provides type-safe database queries and schema management
- Zod schema integration (drizzle-zod) for runtime validation

## Authentication and Authorization

**Current State**: Basic user schema defined (username/password) but not actively used
- Users table exists in schema but no authentication flow implemented
- Application focuses on account analysis, not user management
- Future expansion could add user accounts for tracking scan history

## External Dependencies

### AI Service
**Provider**: OpenRouter (proxy for Grok AI)
- **Model**: x-ai/grok-2-1212 (latest Grok model)
- **Purpose**: Analyze Twitter/X accounts for zombie account indicators
- **Authentication**: API key via `AI_INTEGRATIONS_OPENROUTER_API_KEY`
- **Base URL**: `AI_INTEGRATIONS_OPENROUTER_BASE_URL`

**Analysis Criteria**:
1. Dormancy score (0-100): Measures account inactivity
2. Activity spike score (0-100): Detects suspicious activity patterns
3. Boolean zombie determination
4. Confidence level (0-100)
5. Natural language reasoning

**Design Choice**: Using Grok AI for analysis leverages real-time web knowledge and pattern recognition without requiring direct Twitter API access

### Database
**Provider**: Neon (Serverless PostgreSQL)
- **Driver**: @neondatabase/serverless for edge-compatible connections
- **ORM**: Drizzle ORM for type-safe queries
- **Connection**: Via `DATABASE_URL` environment variable
- **Schema Management**: Drizzle Kit for migrations and schema pushes

### Frontend Services
**Replit Plugins** (development only):
- Vite runtime error modal
- Cartographer (code navigation)
- Dev banner
- Custom meta images plugin for OpenGraph tags

### UI Dependencies
**Shadcn/ui Ecosystem**:
- Radix UI primitives (30+ component packages)
- Lucide React icons
- CMDK for command palette
- Framer Motion for animations
- Embla Carousel
- React Hook Form with Zod resolvers

**Styling**:
- Tailwind CSS v4 with @tailwindcss/vite plugin
- Custom CSS variables for theming
- Share Tech Mono font (Google Fonts) for retro terminal aesthetic

### Media Assets
**Background Music**: Lilypad Lounge audio file
- Stored in `attached_assets/` directory
- Auto-play attempted with user controls (play/pause, volume, mute)
- Audio player component with Slider control

**Fonts**: Share Tech Mono from Google Fonts for authentic terminal/codec appearance

### Build and Development
**Vite**: Frontend build tool and dev server
- Custom plugins for Replit integration
- OpenGraph image meta tag injection
- Client served from port 5000 in development

**ESBuild**: Server bundling
- Selective dependency bundling (allowlist pattern)
- Reduces cold start times by bundling frequently-used packages
- External dependencies for lighter packages

**TypeScript**: Full type safety across client/server/shared code
- Shared types via `@shared/*` path alias
- Strict mode enabled for maximum type checking