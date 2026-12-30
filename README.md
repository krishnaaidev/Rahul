# Rahul Kumar — MERN Portfolio

Responsive developer portfolio built with **MongoDB, Express.js, React (Vite), and Node.js**, featuring a sleek dark mode with a persistent light/dark theme toggle.

## Project Structure

- `client/` — React + Vite frontend (`client/src/data/portfolioData.js` holds all profile content)
- `server/` — Express + Mongoose API (`POST /api/contact`, `GET /api/health`)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment (optional for MongoDB):**
   Copy `server/.env.example` to `server/.env` and set `MONGO_URI` if you want contact form messages saved to MongoDB. (If MongoDB is not running locally, the API still starts and handles requests gracefully.)

3. **Run in development (two terminals):**
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

4. **Production build:**
   ```bash
   npm run build
   npm start
   ```
