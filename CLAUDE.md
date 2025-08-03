# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Core Commands
- `npm install` - Install dependencies
- `npm start` - Start development server (opens on localhost:3000)
- `npm run build` - Build for production
- `npm test` - Run tests

### Environment Setup
- Requires Supabase environment variables:
  - `REACT_APP_SUPABASE_URL`
  - `REACT_APP_SUPABASE_ANON_KEY`

## Project Architecture

### High-Level Overview
오르빗 (Orbit) is a Korean value-based matching service built with React 18 and Supabase. The app helps users find people with compatible life values and interests through a questionnaire-based matching system and group meetups.

### Core Architecture
- **Frontend**: React 18 with TypeScript, Create React App
- **Backend**: Supabase (PostgreSQL database, authentication, real-time)
- **State Management**: React hooks with local state
- **Styling**: Pure CSS with component-scoped stylesheets

### Application Flow
1. **Life Direction Selection**: Users choose their core life values from predefined options
2. **Preferences Input**: Users enter favorite artist and movie preferences  
3. **Orbit View**: Shows compatibility statistics and matching results
4. **Room System**: Users can browse, create, and join meetup rooms
5. **Authentication**: Sign up/login flow with profile management

### Key Components Structure

#### Screen Navigation
The app uses a screen-based navigation system controlled by `App.tsx`:
- `life` - Life direction questionnaire
- `preferences` - Artist/movie preferences input
- `orbit` - Value compatibility dashboard
- `rooms` - Meetup room listings
- `roomDetail` - Individual room details
- `profile` - User profile management
- `signup`/`login` - Authentication flows

#### Core Services
- **AuthService** (`src/lib/auth.ts`): Handles all authentication, user profiles, and room operations
- **Supabase Client** (`src/lib/supabase.ts`): Database connection and type definitions

### Database Schema
The backend design is documented in `backend-design.md` with the following key tables:
- `users` - Basic user accounts
- `user_profiles` - Extended profile information
- `life_directions` - Master data for value options
- `user_life_directions` - User's selected values
- `rooms` - Meetup groups
- `room_members` - Room participation tracking

### Authentication Strategy
The app uses a hybrid authentication approach:
- Primary: Supabase Auth with email/password
- Fallback: localStorage-based temporary sessions for development
- Automatic profile creation during signup with life direction and preference data

### Component Patterns
- Each major screen has its own component file with corresponding CSS
- Components follow a pattern of receiving props for state and callbacks for actions
- User state flows through the main App component and is passed down as needed

### Matching Algorithm
The system implements a basic compatibility scoring based on:
- Life direction alignment (primary factor)
- Shared interests in artists and movies
- Geographic proximity (region-based)

### Room System Features
- Host-created rooms with participant limits
- Automatic host participation tracking
- Real-time member count updates
- Join/leave functionality with validation