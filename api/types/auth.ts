import { Request } from "express";

export interface FirebaseUserPayload {
  uid: string;
  email: string;
  name?: string;
}

export interface AppUserPayload {
  id: string;
  email: string;
  role?: string;
  isPremium?: boolean;
  name?: string;
}

export type AuthenticatedRequest = Request & {
  firebaseUser?: FirebaseUserPayload;
  user?: AppUserPayload;
};
