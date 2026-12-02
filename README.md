# EV Price Navigator

> **English:** EV Price Navigator compares electric-car prices across European countries (incl. subsidies and exchange rates) and calculates total cost of ownership. Next.js + Firebase/Firestore + Vercel cron scrapers. Docs below are in Slovak; MIT licensed.


Webová aplikácia na porovnávanie cien elektromobilov v Európe a výpočet celkových nákladov vlastníctva (TCO).

- **Price radar** (`/porovnanie`): ceny modelov podľa krajín, dotácie, graf a detail ceny
- **TCO kalkulačka** (`/tco`): celkové náklady vlastníctva elektromobilu
- Ceny sa zbierajú scraperom (napr. Tesla) a prepočítavajú výmennými kurzami, denne ich aktualizuje cron
- Dáta v Firestore, hosting na Vercele

## Stack

Next.js (App Router, Turbopack) · React · Tailwind CSS · Base UI · Firebase (Firestore, Admin SDK) · Vercel KV · Resend

## Rýchly štart

```bash
npm ci
cp .env.example .env.local   # doplň hodnoty
npm run dev                  # http://localhost:3000
npm run seed                 # naplní Firestore základnými dátami (potrebuje Firebase Admin kľúče)
```

Postup nasadenia (Firebase projekt, Vercel, premenné prostredia): [`DEPLOYMENT.md`](DEPLOYMENT.md).

## Príkazy

```bash
npm run dev     # vývojový server
npm run build   # produkčný build
npm run lint    # ESLint
npm run seed    # seed Firestore
```

Pravidlá Firestore a indexy sú v `firestore.rules` a `firestore.indexes.json`. Súkromné kľúče (`*firebase-adminsdk*.json`, `.env*`) nikdy necommituj.

## Licencia

[MIT](LICENSE) © 2026 vladisdonic
