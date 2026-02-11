# Wordloom

Wordloom is a daily word puzzle game built as a full-stack project using React and Node.js.

The goal of this project was to build a word game with proper backend validation instead of relying only on frontend logic.

---

## What It Does

- Generates one deterministic word per day (same for all users)
- Validates guesses on the backend
- Prevents duplicate daily submissions
- Tracks streaks and performance statistics
- Shows global and daily leaderboards

---

## Tech Stack

### Frontend
- React
- Custom CSS

### Backend
- Node.js
- Express
- PostgreSQL (Neon)
- JWT authentication
- bcrypt for password hashing
- Custom Trie structure for dictionary validation
