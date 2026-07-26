import type { ReactNode } from "react";
import { NavBar } from "./NavBar";

/** Wraps every authenticated page in the nav bar + a consistent content width. */
export function AppShell({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="min-h-screen bg-canvas">
      <NavBar />
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
