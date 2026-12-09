"use client";

import { signOut } from "next-auth/react";

export function AdminSignOut() {
  return <button className="button button-outline" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>;
}
