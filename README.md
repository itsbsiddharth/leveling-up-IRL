# Leveling Up IRL

I wanted my study timer to feel a little more like a game. Finish a study session or a workout and you earn XP. Log a distraction and you lose HP. Recovery brings it back.

[Open the app](https://grindirl.netlify.app/?app) | [Product overview](https://grindirl.netlify.app/about) | [Leaderboard](https://grindirl.netlify.app/achievements?rankings=1)

![Leveling Up IRL](public/leveling-up.png)

Start a timer or add a session manually. You can also set quests, keep a streak and compare ranks on the leaderboard.

## How it works

### XP and HP

| Activity | Effect |
|---|---|
| Intellectual / Physical | **+1 XP per minute**. +50% for high-quality sessions. +5 XP bonus at 30 min and another +5 at 60 min. |
| Distractions | **−1 HP per 5 minutes**. Time beyond the first hour costs 50% more. Capped at 60 HP per session. |
| Recovery | **+2 HP per minute**, capped at 60 HP per session. |

Sessions longer than 12 hours ask for confirmation before they are logged.

### Ranks

| Rank | XP required |
|---|---:|
| E-Rank Hunter | 0 |
| D-Rank Hunter | 500 |
| C-Rank Hunter | 1,500 |
| B-Rank Hunter | 3,500 |
| A-Rank Hunter | 7,000 |
| S-Rank Hunter | 15,000 |

S-Rank is split into levels of 2,000 XP. After S-Rank Level 5, every additional level costs 1,000 XP, with no cap.

## Getting started

### Prerequisites

- Node.js 22 (22.12 or newer)
- A [Firebase](https://firebase.google.com) project with **Authentication** (Google and Email link providers) and **Cloud Firestore** enabled

### Installation

```bash
git clone https://github.com/itsbsiddharth/leveling-up-IRL.git
cd leveling-up-IRL
npm ci
```

### Configuration

Copy `.env.example` to `.env.local` and fill in your own Firebase web settings. Keep OAuth client secrets and service account keys out of the app. Vite publishes every `VITE_` value used by the browser.

The production build uses the public web settings in `.env.production`. For a separate deployment, set all seven variables in the build environment on your host.

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Then publish the contents of [`firestore.rules`](firestore.rules) under **Firebase Console → Firestore Database → Rules**.

See [`FIREBASE_SETUP.md`](FIREBASE_SETUP.md) for a step-by-step Firebase walkthrough.

### Run

```bash
npm run dev        # start the dev server at http://localhost:8080
npm run build      # production build to dist/
npm run preview    # serve the production build locally
npm run lint       # lint with ESLint
```

## Architecture

### Tech stack

| Layer | Technology |
|---|---|
| UI | React 18, TypeScript, Tailwind CSS, shadcn/ui (Radix UI), Framer Motion |
| State | React Context (`AuthContext`, `GameContext`, `PopupContext`), TanStack Query |
| Routing | React Router |
| Backend | Firebase Authentication, Cloud Firestore, Cloud Functions |
| Audio | Howler.js |
| Build | Vite |

### Project structure

```
src/
├── components/     UI components, grouped by feature
│   ├── achievements/
│   ├── dashboard/
│   ├── layout/
│   ├── leaderboard/
│   ├── popups/
│   ├── profile/
│   ├── timer/
│   └── ui/
├── context/        Auth, game-state and popup providers
├── firebase/       User and leaderboard services, schema
├── hooks/          Custom React hooks
├── pages/          Routes: Index, Timer, Quests, Achievements, Profile
└── utils/          Rank maths, activity summaries, popup helpers
functions/          Firebase Cloud Functions
public/             Static assets: images, sounds, music
```

### Data model

| Collection | Contents | Access |
|---|---|---|
| `users/{uid}` | Profile, settings and game stats (XP, HP, streak) | Owner only |
| `users/{uid}/userActivities` | Logged sessions: type, minutes, XP/HP change, quality flag | Owner only |
| `users/{uid}/userQuests` | Quests: title, category, XP value, due date, notes | Owner only |
| `users/{uid}/userAchievements` | Unlocked achievements | Owner only |
| `leaderboard/{uid}` | Player summary with name, XP and rank | Signed-in users read; owner writes |

Access is enforced by [`firestore.rules`](firestore.rules).

### Cloud Functions

| Function | Schedule | Purpose |
|---|---|---|
| `updateLeaderboard` | Every 30 minutes | Rebuilds leaderboard entries from user stats |
| `resetDailyQuests` | Daily, 00:00 | Resets daily quests |
| `awardStreakBonuses` | Daily, 01:00 | Grants streak rewards |

## Deployment

The app is a static single-page build and deploys to any static host. A Netlify configuration with SPA
redirects is included in [`netlify.toml`](netlify.toml):

```bash
npm run build      # outputs to dist/
```

Deploy the Cloud Functions separately:

```bash
firebase deploy --only functions
```

Remember to add your production domain under **Firebase Console → Authentication → Settings → Authorized domains**.

## Documentation

| Document | Topic |
|---|---|
| [`FIREBASE_SETUP.md`](FIREBASE_SETUP.md) | Firebase project setup |
| [`BACKGROUND_FEATURE.md`](BACKGROUND_FEATURE.md) | Animated background system |
| [`MEDIA_REQUIREMENTS.md`](MEDIA_REQUIREMENTS.md) | Image, sound and music assets |
| [`MOBILE_IMPROVEMENTS.md`](MOBILE_IMPROVEMENTS.md) | Mobile layout work |
| [`MOBILE_FIXES.md`](MOBILE_FIXES.md) | Mobile bug fixes |

## Contributing

Issues and pull requests are welcome. For larger changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push and open a pull request

## Acknowledgements

Inspired by the "System" and hunter ranks of the *Solo Leveling* series. This is an independent fan project and is
not affiliated with or endorsed by the rights holders. Music and other third-party media in `public/` remain the
property of their respective owners.

---

<div align="center">
Built by <a href="https://bsid.dev">Siddharth</a>
</div>
