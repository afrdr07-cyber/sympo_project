# Deployment

This project can be deployed to Vercel (recommended) for the frontend and Firebase Hosting for static assets if desired. The backend uses Firebase services (Firestore, Storage, Auth).

Vercel (quick):
1. Create a Vercel project, connect the Git repository.
2. Set environment variables (VITE_FIREBASE_...)
3. Set build command: `npm run build` and output directory: `dist`.

Firebase Hosting (optional):
1. Initialize Firebase hosting in the project folder: `firebase init hosting`.
2. Configure deploy target and set public directory to `dist` from Vite build.
3. Deploy with `firebase deploy --only hosting`.

Security & Rules:
- Deploy Firestore rules in `firestore.rules` and Storage rules in `storage.rules` using `firebase deploy --only firestore:rules,storage:rules`.

Troubleshooting:
- If build fails due to missing env vars, ensure all `VITE_` variables are present in Vercel environment settings.
