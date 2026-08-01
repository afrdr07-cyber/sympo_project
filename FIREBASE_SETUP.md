# Firebase Setup

Collections used:
- users
- registrations
- payments
- attendance
- certificateTemplates
- certificates
- winners
- notifications
- announcements
- ai_kb
- ai_settings
- ai_conversations

Recommended indexes:
- registrations: index by createdAt
- payments: index by createdAt, transactionId
- attendance: index by eventId + eventDate
- winners: index by generatedAt

Security rules:
- See `firestore.rules` and `storage.rules` in repository root. Review and test them locally with the Firebase Emulator Suite before deploying to production.

Storage:
- Uploads: `payment-screenshots/{paymentId}/{filename}`
- Certificate PDFs: `certificates/{certificateId}.pdf`
- Template backgrounds: `certificate-templates/{templateId}/{filename}`

Indexes:
- Index definitions are included in `firestore.indexes.json`. Deploy them with the Firestore rules or import into the console.

Local emulator (recommended for staging verification):
1. Install Firebase CLI: `npm install -g firebase-tools` (if not already installed).
2. Authenticate: `firebase login` (use a staging account or a CI service account for automation).
3. Start the emulators in the repo root:
   ```bash
   firebase emulators:start --import=./seed --export-on-exit
   ```
4. The emulators will use the `firestore.rules` and `storage.rules` files from this repository and listen on the ports defined in `firebase.json`.

Deploy rules and indexes to a staging project:
1. Set project: `firebase use --add` and choose a staging Firebase project.
2. Deploy rules and indexes only (safe step):
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage:rules --project your-staging-project-id
   ```

Notes on costs and free tier:
- Avoid unbounded collection scans in client code. Prefer paginated reads and indexed queries.
- For high-volume analytics, use scheduled Cloud Functions to aggregate counters rather than scanning full collections client-side.
