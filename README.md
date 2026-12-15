This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## GyaniChacha — Class 1 Math Adventure Prototype

A standalone, frontend-only, voice-first gamified prototype: **Lulu the lizard** guides a Class 1 child through three sequential stops — Counting Garden → Number Bridge (missing number) → Little Orchard (2 × 2 as groups) — with tap-to-count visuals, speech answers (`en-IN`), XP + stars, gentle hints, and a completion celebration. No accounts, tracking, ads, timers, or XP loss.

### Run it

```bash
npm install
npm run dev        # http://localhost:3000
# production check:
npm run build && npm run start
npm run lint
npx tsc --noEmit
```

### Test voice

1. Use Chrome or Edge over `localhost` (secure context) and allow microphone permission.
2. Tap **Start Adventure**, then tap the big microphone and say the number (e.g. "Four").
3. The transcript appears ("You said…"), then Lulu reacts. Tap answers always work as an alternative.
4. In Firefox/Safari (no `SpeechRecognition`) a friendly fallback explains voice is unavailable while tap answers keep working. Hindi/Marathi speech is **not** implemented — `en-IN` only, structured for future locales.

### Architecture notes

- Data-driven activities: `src/features/math/activities.ts`; copy centralized in `src/features/math/strings.ts` (ready to migrate to the scaffold's `next-intl`).
- Speech: `src/lib/speech/` (recognition hook + number-word normalizer, zero–twenty).
- Scoring/progression: `src/lib/game/useAdventureProgress.ts` — XP awarded exactly once per activity client-side. **Production XP must be validated/issued by a trusted backend.**
- Character: `src/components/character/LizardMascot.tsx` implements the `idle | happy | thinking | encouraging | celebrating` mood API so mascots are swappable without rewriting the game.
