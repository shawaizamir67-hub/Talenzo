# Talenzo Design Guidelines

## App Overview
Talenzo is a talent exchange community mobile app where users can offer skills they have, request skills they need, connect through messaging, and search for talents and people. The brand emphasizes community-building through mutual skill sharing.

## Architecture Decisions

### Authentication
**Required** - This app has social/community features including:
- User-to-user skill exchanges
- Chat/messaging functionality
- User profiles with skills offered and needed
- Community search

**Implementation:**
- Use SSO (Apple Sign-In for iOS, Google Sign-In for Android)
- Mock auth flow in prototype using local state
- Include Login/Signup screens before splash with:
  - Privacy policy and terms of service links (placeholder)
  - Brand messaging: "Join the talent exchange community"
- Profile/Account screen accessible from tab bar or header:
  - User avatar (customizable)
  - Display name
  - Bio/skills summary
  - Log out (with confirmation)
  - Delete account (Settings > Account > Delete, double confirmation)

### Navigation
**Bottom Tab Navigation** (4 tabs total):
- Give (offer skills)
- Get (request skills)
- Circle (chats)
- Search (discover talents/people)

**No floating action button needed** - Each tab has its own primary action within the screen.

## Screen Specifications

### 1. Splash Screen
- **Purpose:** Brand introduction during app initialization
- **Layout:**
  - No header
  - Centered content on black background
  - Top inset: none (full screen)
  - Bottom inset: none (full screen)
- **Components:**
  - App name "Talenzo" in large display text
  - Tagline "Talent to Talent, build a community." below
  - Optional: subtle loading indicator at bottom

### 2. Give Skill Screen (Tab 1)
- **Purpose:** Users post/list skills they can offer to others
- **Layout:**
  - Custom header with title "Give a Skill" and subtitle
  - Floating action button (bottom right) to create new skill post
  - Scrollable list of user's posted skills
  - Top inset: insets.top + Spacing.xl (transparent header)
  - Bottom inset: tabBarHeight + Spacing.xl + FAB space
- **Components:**
  - Skill cards displaying: skill title, brief description, category icon
  - Empty state: "Add your first talent to share with the community"
  - FAB with plus icon for adding new skill

### 3. Get Skill Screen (Tab 2)
- **Purpose:** Users post/list skills they want to learn or acquire
- **Layout:**
  - Custom header with title "Get a Skill" and subtitle
  - Floating action button (bottom right) to create new skill request
  - Scrollable list of user's skill requests
  - Top inset: insets.top + Spacing.xl (transparent header)
  - Bottom inset: tabBarHeight + Spacing.xl + FAB space
- **Components:**
  - Request cards displaying: requested skill, why they need it, urgency/priority indicator
  - Empty state: "What talents do you want to learn?"
  - FAB with plus icon for adding new request

### 4. Circle (Chats) Screen (Tab 3)
- **Purpose:** View and access conversations with community members
- **Layout:**
  - Custom header with title "Grow Your Circle"
  - Scrollable list of chat conversations
  - Top inset: insets.top + Spacing.xl (transparent header)
  - Bottom inset: tabBarHeight + Spacing.xl
- **Components:**
  - Chat list items with: user avatar, name, last message preview, timestamp, unread indicator
  - Empty state: "Start connecting with talented people"
  - Swipe actions for archive/delete (optional)

### 5. Search Screen (Tab 4)
- **Purpose:** Discover talents, skills, and community members
- **Layout:**
  - Custom header with tagline "The community built on Talent."
  - Search bar at top (sticky)
  - Scrollable results below
  - Top inset: insets.top + Spacing.xl (transparent header)
  - Bottom inset: tabBarHeight + Spacing.xl
- **Components:**
  - Search input with icon
  - Filter chips (All, People, Skills Offered, Skills Needed)
  - Result cards with: user/skill info, match score/relevance
  - Empty state: "Search for talents or people in your community"

### 6. Create Skill Post Screen (Modal)
- **Purpose:** Add a skill to offer or request
- **Layout:**
  - Standard navigation header with "Cancel" (left) and "Post" (right)
  - Scrollable form
  - Top inset: Spacing.xl (standard header)
  - Bottom inset: insets.bottom + Spacing.xl
- **Components:**
  - Form fields: Skill title, description, category picker, proficiency level (for Give), urgency (for Get)
  - Submit button in header
  - Keyboard-aware scroll view

### 7. User Profile Screen (Stack or Modal)
- **Purpose:** View other users' profiles, see their offered/requested skills
- **Layout:**
  - Standard header with back button, optional message button (right)
  - Scrollable content
  - Top inset: Spacing.xl
  - Bottom inset: insets.bottom + Spacing.xl
- **Components:**
  - Profile header: avatar, name, bio, member since
  - Tabbed sections: Skills Offered, Skills Needed
  - Contact/message button
  - Skill cards (same as Give/Get screens)

## Design System

### Color Palette
- **Primary:** #42A5F5 (Light Blue) - main brand color, active states, CTAs
- **Secondary:** #FFA726 (Orange) - accents, highlights, secondary actions
- **Background:** #FFFFFF (White) - main screen backgrounds
- **Splash/Dark:** #000000 (Black) - splash screen, possible dark mode base
- **Text Primary:** #000000
- **Text Secondary:** #555555
- **Text Tertiary:** #888888
- **Borders:** #CCCCCC
- **Input Background:** #F0F0F0
- **Success:** #4CAF50 (for confirmations)
- **Error:** #F44336 (for warnings)

### Typography
- **Display (Splash):** 48px, bold, used for "Talenzo"
- **H1 (Screen Titles):** 28px, bold, used for main screen headers
- **H2 (Card Titles):** 20px, semi-bold, used for skill/chat titles
- **Body:** 16px, regular, used for descriptions and secondary text
- **Caption:** 14px, regular, used for timestamps and metadata
- **Search Placeholder:** 16px, #888888

### Spacing Scale
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 20px
- xxl: 24px

### Component Specifications

#### Skill Cards
- White background with subtle border (#EEEEEE, 1px)
- Border radius: 12px
- Padding: 16px
- Press feedback: slight scale down (0.98) and opacity (0.8)
- Shadow: none (flat design)

#### Tab Bar
- Background: #FFFFFF
- Border top: 0.3px, #CCCCCC
- Active tint: #42A5F5
- Inactive tint: #555555
- Icons: Use Feather icons from @expo/vector-icons

#### Floating Action Button
- Background: #42A5F5 (primary color)
- Size: 56x56px
- Border radius: 28px (circular)
- Icon: white plus or relevant action icon
- Position: bottom right, 16px from edges
- Shadow specifications:
  - shadowOffset: {width: 0, height: 2}
  - shadowOpacity: 0.10
  - shadowRadius: 2
- Press feedback: scale to 0.95

#### Search Bar
- Background: #F0F0F0
- Border radius: 10px
- Padding: 12px horizontal
- Placeholder color: #888888
- Icon: search icon in #555555 on left

#### Chat List Items
- Press feedback: background changes to #F5F5F5
- Avatar: 48x48px circular
- Right accessory: timestamp and unread badge

#### Empty States
- Center-aligned text and icon
- Icon: relevant Feather icon in #CCCCCC, 64px
- Text: 16px, #888888
- Optional CTA button below

### Visual Design Principles
- **Flat Design:** Minimal shadows, clean borders, emphasis on color and typography
- **Community Focus:** Warm, approachable, emphasizing connections between people
- **Clarity:** Clear labels, obvious actions, easy to understand skill exchange flow
- **Touch Targets:** Minimum 44x44px for all interactive elements
- **Feedback:** All touchable elements must provide immediate visual feedback

### Icons
- Use Feather icon set from @expo/vector-icons
- Tab icons: 24px
  - Give: gift or upload
  - Get: download or search
  - Circle: message-circle or users
  - Search: search
- Action icons: 20-24px
- Never use emojis in UI

### Critical Assets
1. **User Avatars (5 preset options):**
   - Abstract geometric patterns in brand colors
   - Circular format, 200x200px
   - Professional but friendly aesthetic
   - Colors: combinations of light blue, orange, white, and gray
2. **Skill Category Icons (if used):**
   - Simple line icons for categories (music, design, code, language, sports, etc.)
   - Consistent style with Feather icons

### Accessibility
- Text contrast ratio: minimum 4.5:1 for body text
- Touch targets: minimum 44x44 points
- Support Dynamic Type (iOS) / font scaling (Android)
- Provide clear focus indicators for keyboard navigation
- Include meaningful labels for screen readers on all interactive elements
- Color is not the only indicator of state (use icons, text, or patterns)

### Interaction Design
- **Pull-to-refresh** on all list screens
- **Swipe gestures:** Consider swipe-to-delete on skill cards and chat items
- **Smooth transitions:** 250-300ms duration for screen transitions
- **Loading states:** Skeleton screens for lists, spinner for actions
- **Error handling:** Toast notifications for non-critical errors, modal alerts for critical actions
- **Haptic feedback:** Subtle vibration on important actions (post skill, send message)