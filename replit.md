# BrewMeet - Coffee Queue Social App

## Overview
BrewMeet is a mobile app where people can pre-order coffee and get matched with others in the queue. Users can chat while waiting for their coffee, making the coffee shop experience more social.

## Architecture
- **Frontend**: Expo Router with React Native, file-based routing
- **Backend**: Express server on port 5000 (landing page + API)
- **State**: AsyncStorage for local persistence, React Context for shared state
- **Font**: Nunito (Google Fonts)

## Key Features
- Profile setup (name, bio, favorite order)
- Coffee pre-ordering with drink menu (hot, cold, specialty)
- Size and extras customization
- Queue matching animation
- In-app chat with matched users
- Match history on home screen

## Project Structure
- `app/` - Screens (index, onboarding, order, matching, chat/[id])
- `components/` - Reusable UI (Avatar, DrinkCard, MatchCard, ErrorBoundary)
- `lib/` - Business logic (app-context, storage, coffee-menu, query-client)
- `constants/` - Theme colors
- `server/` - Express backend

## Recent Changes
- 2026-02-09: Initial build of BrewMeet app
  - Created profile onboarding flow
  - Built coffee menu with categories, sizes, and extras
  - Implemented matching animation screen
  - Built chat interface with auto-reply simulation
  - Set up warm terracotta/cream color theme
  - Generated custom app icons
