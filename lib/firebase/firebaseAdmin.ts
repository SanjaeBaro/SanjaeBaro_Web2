// lib/firebaseAdmin.ts
import { getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import admin from "firebase-admin"
import { getAuth } from "firebase-admin/auth";
import serviceAccount from "../../serviceAccountKey.json";


export const adminApp =
  getApps().length === 0
    ? admin.initializeApp({
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
      })
    : admin.app();

export const db = getFirestore();

// ✅ Auth (Admin)
export const auth = getAuth();