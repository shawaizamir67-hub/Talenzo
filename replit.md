# Talenzo - Talent Exchange Community App

## Overview
Talenzo is a mobile talent exchange community app built with React Native and Expo. Users can offer skills they have (Give), request skills they want to learn (Get), connect through chat (Circle), and search for talents and people in the community (Search).

**Tagline:** "Talent to Talent, build a community."

## Current State
- **Version:** 1.0.0 (Prototype)
- **Status:** Frontend prototype complete with in-memory data storage
- **Last Updated:** November 30, 2025

## Project Architecture

### Tech Stack
- React Native with Expo SDK 54
- React Navigation 7 (Bottom Tab + Native Stack navigators)
- TypeScript
- react-native-reanimated for animations
- react-native-gesture-handler for touch interactions

### Directory Structure
```
/
├── App.tsx                    # Root component with splash screen logic
├── navigation/
│   ├── MainTabNavigator.tsx   # Main navigation (tabs + stack for modals)
│   └── screenOptions.ts       # Shared screen options
├── screens/
│   ├── SplashScreen.tsx       # Loading/branding screen
│   ├── GiveSkillScreen.tsx    # List skills user can offer
│   ├── GetSkillScreen.tsx     # List skills user wants to learn
│   ├── CircleScreen.tsx       # Chat/connections screen
│   ├── SearchScreen.tsx       # Search talents and people
│   └── CreateSkillScreen.tsx  # Modal for adding new skills
├── components/
│   ├── SkillCard.tsx          # Skill listing card
│   ├── ChatItem.tsx           # Chat conversation item
│   ├── SearchResult.tsx       # Search result item
│   ├── EmptyState.tsx         # Empty state placeholder
│   ├── FloatingActionButton.tsx # FAB for adding skills
│   ├── HeaderTitle.tsx        # Custom header with app logo
│   └── [themed components]    # ThemedText, ThemedView, etc.
├── stores/
│   └── skillStore.ts          # In-memory skill data store
├── constants/
│   └── theme.ts               # Design tokens (colors, spacing, typography)
└── hooks/
    └── [utility hooks]        # useTheme, useScreenInsets, etc.
```

## Design System

### Brand Colors
- **Primary:** #42A5F5 (Light Blue)
- **Secondary:** #FFA726 (Orange)
- **Background:** #FFFFFF (Light) / #000000 (Dark)

### Typography
- Display: 48px bold (splash screen)
- H1: 28px bold (screen titles)
- H2: 24px semi-bold
- H3: 20px semi-bold
- Body: 16px regular
- Small: 14px regular

### Key Features
1. **Give Skills** - Post talents you can offer to others
2. **Get Skills** - Request talents you want to learn
3. **Circle** - Chat with community members (placeholder)
4. **Search** - Find talents by keyword and filter by type

## User Preferences
- None recorded yet

## Recent Changes
- Initial prototype build (November 30, 2025)
- Created all core screens with functional skill management
- Implemented in-memory skill store for prototype
- Applied Talenzo brand design with blue/orange color scheme

## Future Enhancements
- Backend integration for persistent data
- User authentication
- Real-time chat messaging
- User profiles and skill portfolios
- Skill matching algorithm
