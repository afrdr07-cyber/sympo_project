# API & Services Documentation

This project uses client-side service modules in `src/lib/` to interact with Firebase. These are not HTTP endpoints but encapsulate Firestore/Storage interactions.

Key service modules:
- src/lib/auth.ts: auth helpers (register, login, google sign-in, send verification)
- src/lib/registration.ts: event catalog and registration CRUD
- src/lib/payments.ts: payment CRUD and screenshot upload
- src/lib/attendance.ts: attendance record helpers and addOrUpdateAttendanceEntry
- src/lib/certificates.ts: certificate template CRUD, PDF generation (pdf-lib), storage upload
- src/lib/winners.ts: winner candidate evaluation and persistence
- src/lib/ai.ts: AI provider abstraction, KB CRUD, mock provider
- src/lib/analytics.ts: KPI aggregation and CSV exporter

Usage:
- These modules are imported by pages and UI components. They return Promises and use Firestore queries. For large datasets prefer pagination and indexed queries.

Cloud Functions (recommended):
- Signed QR token generator (issue short-lived signed tokens for QR verification)
- Certificate generation worker (offload heavy PDF generation to server-side or scheduled jobs)
- Analytics aggregator (scheduled functions to create counters and summaries)
