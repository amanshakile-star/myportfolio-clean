# Firebase Setup Guide

This portfolio uses **Firebase Authentication** and **Cloud Firestore** (project: `abdushekur-portfolio`) for dynamic project management, privacy-conscious visitor analytics, and contact form submissions. Firebase Storage is not used.

## 1. Existing Firebase Project & Admin Record

- **Project ID**: `abdushekur-portfolio`
- **Auth Domain**: `abdushekur-portfolio.firebaseapp.com`
- **Admin Registry Collection**: `adminUsers/{uid}` (expected fields: `email`, `role: "admin"`, `active: true`)
- Deploy `firestore.rules` to `abdushekur-portfolio` using the Firebase Console (Firestore Database → Rules) or Firebase CLI (`firebase deploy --only firestore:rules --project abdushekur-portfolio`).

## 2. Environment Variables (Local & Vercel)

Add these exact variables to `client/.env.local` locally and in **Vercel → Project Settings → Environment Variables**:

```env
VITE_FIREBASE_API_KEY=<your-firebase-web-api-key>
VITE_FIREBASE_AUTH_DOMAIN=abdushekur-portfolio.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=abdushekur-portfolio
VITE_FIREBASE_MESSAGING_SENDER_ID=<your-messaging-sender-id>
VITE_FIREBASE_APP_ID=<your-firebase-web-app-id>
```

You can find `apiKey`, `messagingSenderId`, and `appId` in Firebase Console → Project Settings → Your apps (Web app).

## 3. CV PDF & Project Images

- **CV PDF**: Served statically from `client/public/resume.pdf`. Replace `client/public/resume.pdf` directly whenever you update your CV.
- **Project Thumbnails & Screenshots**: Managed as image URLs directly inside the Admin Dashboard (`/admin`).

## 4. Initial Project Sync

1. Visit `/admin/login` and sign in with your authorized Firebase Authentication email (`abdushakuraman7@gmail.com`) and password.
2. Click **Sync Projects to Firestore** in `/admin` to import the initial projects into Cloud Firestore.
3. Subsequent project additions, edits, reordering, and deletions take effect immediately on the public portfolio without redeploying.
