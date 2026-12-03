<p align="center"><img src="assets/logo.png" alt="Haq Track logo" width="140"></p>

# Haq Track

**Know your service deadline. Protect your right to timely delivery.**

Haq Track is a multilingual (English, Hindi, Marathi) web app that helps citizens of Maharashtra track the legal deadline for government services under the **Maharashtra Right to Public Services Act, 2015**, get reminded before deadlines and certificate expiries, understand rejections, and prepare first appeals.

**Live demo:** https://haq-track-105961788207.asia-southeast1.run.app/
**Demo video:** [add link or delete this line]

> Assistive tool, not legal advice. Always verify deadlines, fees and required documents on the official Aaple Sarkar portal.

---

## The problem

Citizens are entitled to services such as income, caste and domicile certificates within fixed timelines. In practice, most people:

- do not know their legal deadline
- miss certificate expiry dates until it is too late
- do not understand why an application was rejected
- do not know how to appeal when an office is late

## What Haq Track does

| Feature | What it does |
|---|---|
| **Scan Receipt** | Reads a photo of an application receipt or certificate with Gemini vision and creates a tracked case. The user can edit the extracted fields before saving. |
| **Case timeline** | Shows "Day X of Y, due DD Mon" with a clear status: on track, due soon, due today, overdue. |
| **Reminders** | Alerts at 7, 2 and 0 days before a service deadline and 1 day after; and at 30, 7 and 1 days before a certificate expires. |
| **Rejection Help** | Explains a rejection notice in plain language and checks it against the service's requirements. |
| **Renewals** | Expiry countdown, required-document checklist, and a supporting-document checker for blur and mismatches. |
| **Appeal draft** | Prepares a first-appeal letter for overdue cases. [confirm this works] |
| **Insights** | Dashboard of delays and common rejection reasons. Uses **simulated data**, clearly labelled. |
| **Languages** | Full interface in English, Hindi and Marathi. |
| **Demo mode** | Sample receipt, DEMO DATA cases and a "Fast-forward time" control so every reminder can be seen without waiting. |

## Screenshots

| My Cases | Reminders | Renewals | Insights |
|---|---|---|---|
| ![My Cases](docs/my-cases.png) | ![Reminders](docs/reminders.png) | ![Renewals](docs/renewals.png) | ![Insights](docs/insights.png) |

## How it works

- **Deadlines are deterministic.** All date and deadline calculations are plain code driven by a `services.json` data file. The AI never calculates dates or states legal timelines.
- **Gemini does the language and vision work:** reading receipts and certificates, explaining rejection letters, checking supporting documents, drafting and translating.
- **Legal facts come from `services.json` only**, with source links and a last-verified date. Where a value has not been verified, the app shows "Verify at the official portal" instead of guessing.
- **Firebase** [Firestore and Google sign-in] stores each signed-in user's cases. Guests can use demo mode without signing in.

## Tech stack

- Google AI Studio / Antigravity (build)
- Gemini API (vision, structured JSON output, drafting, translation)
- React, Vite and TypeScript front end, with a Node.js server (`server.ts`) that makes the Gemini calls on the server side
- Firebase Firestore and Authentication
- Google Cloud Run (deployment)

## Privacy and responsible design

- 12-digit ID numbers (for example Aadhaar) are redacted from extracted and generated text.
- [Document images are not stored. Photos are sent to Gemini only to be read.] (confirm this matches your code)
- The Gemini API key is stored as a server-side secret and is never included in client code or this repository. The Firebase web configuration in `firebase-applet-config.json` is a public client identifier; data access is protected by `firestore.rules`.
- Demo cases are labelled **DEMO DATA**. The Insights dashboard is labelled **SIMULATED DATA** and does not represent real government statistics.
- Haq Track is not affiliated with the Government of Maharashtra or the Aaple Sarkar portal.

## Run locally

> Check these steps against the repository before publishing.

```bash
git clone [your repo URL]
cd haq-track
npm install               # or: bun install
cp .env.example .env      # then add your own GEMINI_API_KEY
npm run dev               # check the "scripts" section of package.json
```

Required environment variables (see `.env.example`):

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Gemini API key from Google AI Studio |
| Firebase settings | Project settings for Firestore and sign-in (see `firebase-applet-config.json` and `.env.example`) |

Never commit a real `.env` file.

## Deploy to Cloud Run

The app is deployed from Google AI Studio to Google Cloud Run. To deploy elsewhere, build the container, set the environment variables as secrets, and allow public access.

## Security

Firestore access rules are in `firestore.rules`, with tests in `firestore.rules.test.ts` and notes in `security_spec.md`.

## Data

`services.json` holds, for each supported service (income, caste and domicile certificates): the legal deadline, appellate authority, validity period, required documents and source links. **Values must be filled in from official Aaple Sarkar sources.** Sample values shown in demo mode are marked DEMO DATA.

## Limitations

- Reminders appear inside the app. WhatsApp and SMS alerts are not implemented yet.
- Only three services are supported.
- Insights uses simulated data.
- AI reading of documents can make mistakes, so users should check the extracted details.

## Roadmap

- WhatsApp and SMS reminders through a scheduled backend job
- More services and districts, verified against official sources
- Anonymised, consented analytics for officials
- Integration with the Aaple Sarkar portal

## License

[MIT License. Add a LICENSE file to the repo.]
