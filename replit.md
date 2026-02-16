# BrewMeet - Coffee Queue Social App

## Overview
BrewMeet is a mobile app where people can pre-order coffee and get matched with others in the queue. Users can chat while waiting for their coffee, making the coffee shop experience more social. Focused on Bengaluru coffee shops.

## Architecture
- **Frontend**: Expo Router with React Native, file-based routing, tab navigation
- **Backend**: Express server on port 5000 (landing page + API + Gemini AI integration)
- **State**: AsyncStorage for local persistence, React Context for shared state
- **AI**: Gemini API (via Replit AI Integration) for profile enrichment + prompt enhancement + image generation (gemini-2.5-flash-image)
- **Font**: Nunito (Google Fonts)
- **Maps**: react-native-maps@1.18.0 with platform-specific components (NativeMap.tsx / NativeMap.web.tsx)

## Key Features
- Phone authentication (simulated OTP for Expo Go compatibility)
- Multi-step onboarding (name, bio, interests selection, optional photo)
- Coffee shop discovery: 12 Bengaluru locations with map view (native) and sortable list view
- Coffee pre-ordering with drink menu (hot, cold, specialty), sizes, and extras (INR pricing)
- Interest-based matching with animated matching screen
- In-app chat with auto-reply simulation
- AI-enriched profile insights via Gemini API
- User profile viewer with common/unique interests and chat navigation
- AI Credits system: earn 3 credits per coffee order, spend on AI-generated content
- AI Studio: generate images (profile pics, coffee art, memories) and videos (meetup highlights, reels) using Gemini AI

## Project Structure
- `app/` - Screens (index, auth, verify, onboarding, order, matching, chat/[id], user-profile/[id], ai-studio)
- `app/(tabs)/` - Tab screens (explore, matches, profile)
- `components/` - Reusable UI (Avatar, DrinkCard, NativeMap, ErrorBoundary, KeyboardAwareScrollViewCompat)
- `lib/` - Business logic (app-context, storage, coffee-menu, coffee-shops, interests, query-client)
- `constants/` - Theme colors
- `server/` - Express backend (routes.ts, gemini.ts)

## Navigation Flow
1. `/` (index) - Routing: redirects based on auth/profile state
2. `/auth` - Phone number entry (+91 country code)
3. `/verify` - 6-digit OTP (any code works for demo)
4. `/onboarding` - 4 steps: name, bio+order, interests (2-8), photo
5. `/(tabs)/explore` - Coffee shop discovery with map/list toggle
6. `/(tabs)/matches` - Match history with chat access
7. `/(tabs)/profile` - Profile with AI insights
8. `/order` - Drink selection and ordering
9. `/matching` - Animated match finding
10. `/chat/[id]` - Chat with matched user
11. `/user-profile/[id]` - View matched user's profile

## Technical Notes
- Platform-specific map component: `NativeMap.tsx` (native maps) / `NativeMap.web.tsx` (fallback text)
- Web compatibility: Layout animations disabled on web, platform checks for haptics
- Defensive optional chaining on chatMessages arrays
- Gemini API endpoint: POST /api/enrich-profile
- Gemini API endpoint: POST /api/ai-generate
- Gemini API endpoint: POST /api/memory-agent (image analysis + art generation)
- AI image generation: SVG-based artwork generated via Gemini AI art direction (no external image APIs)
- Body parser limit: 20mb for base64 image uploads

## Recent Changes
- 2026-02-16: Replit AI Integration for Image Generation
  - Switched from direct Google API key to Replit AI Integration (AI_INTEGRATIONS_GEMINI_BASE_URL + AI_INTEGRATIONS_GEMINI_API_KEY)
  - Image generation uses gemini-2.5-flash-image model via Replit credits (no external billing needed)
  - Integration client in server/replit_integrations/image/client.ts
  - All Gemini calls (text + image) now routed through Replit AI Integration
  - Memory Agent: upload a meetup photo + describe the vibe, Gemini vision analyzes the image and creates custom artwork
  - Image upload via expo-image-picker with base64 encoding
  - POST /api/memory-agent endpoint for image analysis
- 2026-02-11: AI Credits & AI Studio feature
  - AI Credits system: earn 3 credits per coffee order
  - Credit costs: profile_pic (3), coffee_art (2), memory (2), meetup_highlight (5), reel (5)
  - AI Studio screen with image/video generation options
  - Gallery for viewing previously generated content
  - Credits earned badge on matching screen
  - AI Studio card on profile tab with credit balance
  - Credits only deducted after successful generation
  - Gemini-powered image prompt generation via /api/ai-generate
- 2026-02-09: Full BrewMeet app build
  - Phone auth + OTP verification flow
  - 4-step onboarding with interests and photo
  - 12 Bengaluru coffee shop locations with map/list discovery
  - Tab navigation (Explore, Matches, Profile)
  - Interest-based matching with animated transitions
  - Chat interface with auto-reply simulation
  - AI profile enrichment via Gemini API
  - Platform-specific NativeMap components for web compatibility
  - Warm terracotta/cream color theme with Nunito font
  - Custom app icons
