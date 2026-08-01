# Install & Local Setup

Requirements:
- Node.js 18+ (recommend LTS)
- npm 9+
- Firebase project for Auth, Firestore, and Storage

Steps:
1. Clone the repository
2. Copy `.env.example` to `.env` and fill Firebase keys
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start development server:
   ```bash
   npm run dev
   ```

Notes:
- The app uses Vite; environment variables must be prefixed with `VITE_`.
- For production builds, run `npm run build` which runs `tsc && vite build`.
