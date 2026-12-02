# Nasadenie: Vercel + Firebase (iba Firestore)

Aplikácia **EVPricer** je Next.js — hostuje sa **výhradne na Vercel**.  
**Firebase Hosting sa nepoužíva.** Firebase slúži len ako databáza (**Firestore**) a cez **Firebase Admin SDK** k nej pristupuje serverový kód na Verceli (Server Components, Route Handlers, cron joby).

## Architektúra v skratke

| Vrstva | Kde beží |
|--------|----------|
| Next.js (SSR, API routes, cron) | **Vercel** |
| Firestore | **Google Firebase** (projekt v konzole) |
| Redis / rate limit (voliteľné) | **Vercel KV** |

## 1. Firebase projekt (bez Hosting)

1. V [Firebase Console](https://console.firebase.google.com/) vytvor projekt (napr. `evpricer`).
2. Zapni **Cloud Firestore** (Native mode), vyber región (napr. `europe-west1`).
3. **Nepridávaj Firebase Hosting** — Next.js nebudeš deployovať na Firebase.
4. Project settings → Service accounts → **Generate new private key** → JSON ulož bezpečne (lokálne / Vercel secrets).
5. Project settings → General → tvoja web app → skopíruj údaje pre **NEXT_PUBLIC_*** premenné.

### Firestore pravidlá a indexy (z tohto repa)

Z koreňa projektu:

```bash
npm install -g firebase-tools
firebase login
firebase use --add   # vyber projekt
firebase deploy --only firestore:rules,firestore:indexes
```

Server používa **Admin SDK** — pravidlá obchádzajú; pravidlá chránia pred omylom použitým **klientským** SDK. Po otvorení čítania z prehliadača uprav `firestore.rules`.

### Seed dát

Lokálne nastav `.env.local` (pozri `.env.example`), potom:

```bash
npm run seed
```

## 2. Vercel

1. Importuj Git repozitár do [Vercel](https://vercel.com/) (alebo `vercel link` + push).
2. **Framework Preset:** Next.js.
3. **Environment Variables** (Production + Preview podľa potreby):

   - Všetky z `.env.example`, ktoré aplikácia používa.
   - `FIREBASE_ADMIN_PRIVATE_KEY`: celý kľúč v jednom riadku s `\n` ako v `.env.example`, alebo Vercel „multiline“ secret.
   - `CRON_SECRET`: náhodný dlhý reťazec; rovnaká hodnota musí byť v hlavičke cronov (Vercel Cron posiela `Authorization: Bearer …` — over v dokumentácii / vlastnej implementácii route).

4. Deploy: push na `main` alebo „Deploy“ z dashboardu.

### Cron joby

`vercel.json` definuje 3 crony. Na **Hobby** pláne je limit počtu cron jobov — ak treba všetky tri, skontroluj [aktuálne limity Vercelu](https://vercel.com/docs/cron-jobs) a prípadne zlúč joby alebo použij vyšší plán.

### Doména `evpricer.eu`

Vercel → Project → Domains → pridaj doménu, nastav DNS podľa návodu (A/CNAME).

## 3. Čo **nepotrebuješ**

- `firebase deploy` pre **hosting** (žiadny `public` build na Firebase).
- Spájanie Firebase Hosting s Next.js — nie je súčasť tejto architektúry.

## 4. Lokálny vývoj

- `.env.local` podľa `.env.example`.
- `npm run dev` — Firestore cez Admin SDK vyžaduje platné admin kľúče; bez nich dátová vrstva padá na **JSON seed** v repozitári.

## 5. Firebase CLI (len pravidlá a indexy)

```bash
cp .firebaserc.example .firebaserc   # doplň ID svojho Firebase projektu
firebase login
firebase deploy --only firestore:rules,firestore:indexes
```

## 6. GitHub → Vercel

1. [vercel.com/new](https://vercel.com/new) → **Import** tvojho repozitára.
2. **Environment Variables:** skopíruj z lokálneho `.env.local` (pozri sekciu 4 a `.env.example`). Nezabudni na `CRON_SECRET`.
3. **Deploy.** Po deployi skontroluj URL a prípadne pridaj vlastnú doménu v Project → Settings → Domains.
