# Project Recovery Prompt

You are recovering an existing AI-powered symposium management platform project. Do NOT recreate the project or overwrite any existing files. Continue working from the current implementation.

## Project Goal
Build a reusable symposium management platform for participants and administrators. The application supports event registration, payment management, participant dashboards, admin ERP workflows, certificates, AI assistance, competitions, and reporting.

## Technology Stack
- React 18 + Vite + TypeScript
- Tailwind CSS
- Firebase Auth, Firestore, Firebase Storage
- React Router DOM
- React Hook Form + Zod
- Framer Motion
- TanStack Table
- Recharts
- pdf-lib
- qrcode

## Current Project Structure
- `src/App.tsx` - main route definitions
- `src/components` - shared UI components and layout wrappers
- `src/lib` - Firebase services, shared logic, and type definitions
- `src/pages/public` - landing page, login, register, event listing
- `src/pages/participant` - participant dashboard, registration, payment, certificates
- `src/pages/admin` - advanced admin ERP pages

## Completed Modules
- Foundation
- Design system
- Landing page
- Authentication
- Registration module
- Participant dashboard
- Registration manager
- Payment module
- Settings module (platform settings, max event limit)
- Advanced admin ERP scaffold (admin dashboard, events, participants, registrations, attendance, announcements, notifications, reports, analytics, and settings)

## Pending Modules
- Full admin ERP feature polish and business logic
- Certificate generation system
- AI assistant and question generation
- Coding competition module
- Winner management
- Full analytics/report exports and PDF generation
- Firestore security rules

## Current Architecture
- `AuthProvider` loads Firebase auth state and user Firestore document.
- `RoleRoute` protects participant-only views.
- `AdminRoute` protects admin-only views.
- Admin pages are wrapped in `AdminLayout`.
- Registration uses `registrations/{userId}` documents.
- Payments use `payments/{paymentId}` documents.
- Platform settings use `settings/platform` document.
- Events are stored in Firestore `events` collection.
- Admin log actions are stored in `adminLogs`.

## Firebase Collections and Schema
- `users`: user profile, `uid`, `email`, `displayName`, `role`, `allowedEventIds`
- `registrations`: participant registration records keyed by `userId`
- `payments`: payment proof records keyed by `paymentId`
- `settings`: platform settings document `platform`
- `events`: event catalog and metadata
- `adminLogs`: admin audit trail
- `announcements`: announcement records
- `notifications`: notification records
- `attendance`: attendance records

## Current Routes
Public:
- `/`
- `/events`
- `/events/:eventId`
- `/login`
- `/register`

Participant:
- `/dashboard`
- `/dashboard/register`
- `/dashboard/registration-success`
- `/dashboard/events`
- `/dashboard/certificates`
- `/dashboard/payment`

Admin:
- `/admin`
- `/admin/participants`
- `/admin/events`
- `/admin/registrations`
- `/admin/attendance`
- `/admin/announcements`
- `/admin/notifications`
- `/admin/reports`
- `/admin/payments`
- `/admin/analytics`
- `/admin/settings`

## Important Files
- `src/lib/firebase.ts`
- `src/lib/AuthProvider.tsx`
- `src/lib/registration.ts`
- `src/lib/payments.ts`
- `src/lib/events.ts`
- `src/lib/types.ts`
- `src/lib/audit.ts`
- `src/pages/participant/RegistrationPage.tsx`
- `src/pages/participant/PaymentPage.tsx`
- `src/pages/participant/ParticipantDashboardPage.tsx`
- `src/pages/admin/AdminEventsPage.tsx`
- `src/pages/admin/PaymentManagerPage.tsx`
- `src/pages/admin/SettingsPage.tsx`
- `src/components/AdminLayout.tsx`
- `src/components/RoleRoute.tsx`
- `src/components/AdminRoute.tsx`

## Environment Variables
Set these in `.env` or environment config:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## Build and Lint Status
- `npm run build` passes successfully.
- `npm run lint` passes successfully.

## Next Recommended Module
Finish the admin ERP feature set and polish remaining admin workflows before moving to certificates.

## Recovery Instructions for the Next AI
1. Open `src/App.tsx` and preserve the current routing structure.
2. Review `src/lib` for Firebase services and shared schemas.
3. Confirm that admin ERP pages are already scaffolded and protected.
4. Continue implementation by refining admin workflows, then proceed to the certificate system.
5. Keep existing architecture, routes, and component structure unchanged unless necessary.
