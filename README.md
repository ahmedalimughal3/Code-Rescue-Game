# Code Rescue

Next.js + TypeScript + MongoDB coding game.

## Chalane ka tareeqa
1. Node 22.18 ya naya install ho.
2. `npm install`
3. `.env.example` ko `.env.local` naam se copy karein.
4. Kam se kam ye bharein: `MONGODB_URI`, `AUTH_SECRET` (32-byte hex: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`), aur Google ya GitHub OAuth credentials.
5. `npm run dev`, phir http://localhost:3000

## Code judge
- `JUDGE_PROVIDER=local`: code aap ke apne PC par chalta hai (Python, Java, g++ install hon). Sirf development ke liye; yeh sandbox nahi hai. Server ko internet par expose na karein.
- `JUDGE_PROVIDER=judge0`: deploy ke liye. `JUDGE_API_URL` aur key bharein. Language ids `lib/languages.ts` mein hain; apne instance ke `GET /languages` se match karein.

## Infinite questions
`GEMINI_API_KEY` + judge0 chahiye. Har AI question do alag solutions se check hota hai, dono match hon tabhi save hota hai.
`/api/cron/generate` (vercel.json) roz aik question banata hai. Aik question par 16 judge runs lagte hain.

## Commands
- `npm run verify:bank` : seed questions check karke `data/expected.json` banata hai
- `npm run test:runner` : code runner aur scoring ke tests

## Notes
- Daily challenge UTC din par chalta hai (Pakistan mein subah 5 baje naya).
- GitHub aur Google login alag alag accounts bante hain.
