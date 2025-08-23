// api/controllers/authController.ts
import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq } from "drizzle-orm";

type FirebaseUser = { uid: string; email: string; name?: string };
type Req = Request & { firebaseUser?: FirebaseUser };

/**
 * POST /auth/firebase-login
 *  - Kräver verifyFirebaseToken (req.firebaseUser finns)
 *  - Skapar user om den saknas, kopplar firebaseUid om saknas
 *  - Returnerar en "me"-payload (utan känsliga fält)
 */
export async function firebaseLoginController(req: Req, res: Response) {
  try {
    const fu = req.firebaseUser;
    if (!fu?.email) {
      return res.status(400).json({ message: "Missing email in token" });
    }

    // Finns user redan?
    const [existing] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, fu.email))
      .limit(1);

    if (!existing) {
      // Skapa ny user
      const [created] = await db
        .insert(schema.users)
        .values({
          email: fu.email,
          name: fu.name || fu.email.split("@")[0],
          role: "user",
          isPremium: false,
          passwordHash: null,     // nullable efter migreringen
          firebaseUid: fu.uid,    // koppla till Firebase UID
        })
        .returning({
          id: schema.users.id,
          email: schema.users.email,
          name: schema.users.name,
          role: schema.users.role,
          isPremium: schema.users.isPremium,
        });

      return res.status(200).json(created);
    }

    // Om user finns men saknar firebaseUid → uppdatera
    if (!existing.firebaseUid) {
      await db
        .update(schema.users)
        .set({ firebaseUid: fu.uid })
        .where(eq(schema.users.id, existing.id));
    }

    // Returnera "me"-payload (vitlistad)
    return res.status(200).json({
      id: existing.id,
      email: existing.email,
      name: existing.name,
      role: existing.role,
      isPremium: !!existing.isPremium,
    });
  } catch (err: any) {
    console.error("firebaseLoginController:", err?.message || err);
    return res.status(500).json({ message: "Failed to login/sync user" });
  }
}
