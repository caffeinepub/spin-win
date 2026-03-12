# Spin & Win

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- User authentication (register/login/logout) with email + password
- User profile: username, persistent score balance
- Spin wheel game with 8 segments (values: 1, 0.75, 0.50, 0.25, -1, -0.75, -0.50, -0.25)
- Smooth animated wheel spin with deceleration
- Fixed pointer/arrow at top of wheel
- Score update after each spin (positive/negative)
- Result popup/banner after spin
- Spin history log (last 10 spins per user)
- Spin button disabled while spinning
- Mobile-first vibrant colorful UI

### Modify
- N/A

### Remove
- N/A

## Implementation Plan

### Backend (Motoko)
- User registration: store email, hashed password, username, score
- Login: validate credentials, return session token
- getProfile: return username + score for authenticated user
- spin: record spin result, update score, store in spin history
- getHistory: return last 10 spin results for user

### Frontend (React + TypeScript)
- Auth screens: Login and Register forms
- Main game screen: spinning wheel canvas/SVG, SPIN button, score display
- Wheel animation using CSS or canvas with requestAnimationFrame
- Result modal/banner after spin resolves
- Spin history panel showing last 10 results
- Responsive mobile-first layout with vibrant Tailwind styling
