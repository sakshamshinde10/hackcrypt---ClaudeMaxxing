# TRIAGE.AI

**Prioritizing Lives, Not Arrival Times.** A frontend-only demonstration of assisted OPD intake, triage suggestions and queue management, built for HACKCRYPT 2.0.

**Live demo:** https://claude-maxxing-hackcrypt.vercel.app/

> Demonstration prototype. Not a medical device and not clinically validated. All patients, clinicians and figures are fictional.

## Run

Requires Node.js 18 or later.

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm test         # triage, queue and staff workflow tests
npm run build    # production build in dist/
```

No API keys, database or backend are needed. Data is kept in the browser's LocalStorage.

## Routes

| Route | Page | Access |
|---|---|---|
| `/` | Public website | Open |
| `/login` | Staff login (simulated) | Open |
| `/patient/register`, `/patient/status/:token?` | Patient self-registration and token status | Open |
| `/privacy`, `/terms`, `/disclaimer` | Plain statements about the prototype | Open |
| `/dashboard`, `/queue`, `/triage`, `/departments`, `/records`, `/analytics`, `/activity`, `/settings` | Staff application | Demo session |
| `/register`, `/help` | Staff intake at the desk, documentation | Demo session |

**Demo sign-in:** use *Continue with Demo Account*, or `demo@triage.ai` / `demo1234`. This only sets a flag in the browser. It is not security.

**Before presenting:** set `CONTACT_EMAIL` in `src/data/site.js` so the contact form can open an email app. While it is empty, the form says nothing was sent and offers the text to copy.

## Demonstration guide (about 4 minutes)

Before you start: **Settings → Reset demo data**, so waiting times are fresh.

| # | Do this | Say this |
|---|---|---|
| 0 | Homepage `/`, scroll once, then **Explore Live Demo** | The public site, the patient entry and the staff application are one product. |
| 1 | **Overview** | One alert is already open: A-112 reported chest pain and sweating in Marathi. |
| 2 | **Live Queue** → *Arrival Order*, then *Approved Priority Order* | As a plain token queue A-112 is near the back. Here it is first; the arrow shows the places gained. |
| 3 | **Patient Registration**: fictional name and age, Hindi, `मुझे सीने में दर्द है और सांस लेने में तकलीफ हो रही है`, consent, **Analyze & Register** | A token, a structured summary, a suggestion and the reason for it. Staff are alerted. |
| 4 | **Review now** → **Approve recommendation** | Nothing is final until a person decides. |
| 5 | In *Awaiting review* pick **A-110** | Vague input is not marked routine. Approve is disabled; staff choose the tier and give a reason. |
| 6 | **Departments** → Open → **Reassign** | Routing changes need confirmation and a reason. |
| 7 | Open `/patient/status/A-105` in a second tab, **My Symptoms Have Worsened**, type `now I cannot breathe` | Switch back to the first tab: the alert has arrived without a refresh. |
| 8 | Review A-105 → **Approve**, then **Activity Logs** | It moves to Emergency, and every step is on the audit trail. |

Voice input works best in Chrome or Edge with an internet connection. Allow the microphone and rehearse on the demo machine. If it fails, type, or use the sample description link.

## What is simulated

| Area | In this prototype | For production |
|---|---|---|
| Symptom extraction | Phrase list in English, Hindi, Marathi and some romanised text. Not AI; it misses many phrasings, and unrecognised input goes to staff. | An AI or NLP provider assigned to `extractionProvider` in `src/services/extraction.js` |
| Triage rules | Illustrative, not reviewed by clinicians | Clinician-authored and validated rules |
| Storage and sync | LocalStorage; tabs in the same browser stay in step | Node, Express, MongoDB, Socket.IO |
| Security | None: sign-in is simulated, with no roles or encryption. The patient screen can open any token. | Authentication, role-based access, per-patient links, encryption, server-side audit log |
| Voice | Browser Web Speech API; the browser may send audio to its speech service | Whisper or Bhashini |
| Languages | Intake in three languages; only navigation, page titles and part of the patient screen are translated | Full localisation |

Do not enter real patient information.

## How ordering works

1. Waiting patients come before those already in consultation.
2. Tier: Immediate, Urgent, Needs verification, Routine. Staff-approved tier if there is one, otherwise the suggestion (labelled *suggested*).
3. While a review is pending, a newer suggestion can raise priority but never lower it.
4. Within a tier, open reassessment requests first, then arrival time.

A long wait shows a recheck reminder. It never moves anyone above an emergency.

## Structure

```
src/
  services/    extraction.js, triage.js, queue.js   (framework-free; reusable on a server)
  store/       useStore.js                          (swap these actions for API calls)
  data/        seed.js                              (synthetic records)
  features/    marketing, registration, queue, triage, departments, analytics
  pages/  layouts/  components/  utils/  styles/
```

## Photographs

From Unsplash under the Unsplash License. Sources are listed in `public/images/CREDITS.md`.

When deploying, configure the host to serve `index.html` for all routes so that deep links work.
