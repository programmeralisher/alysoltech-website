import type { Metadata } from "next";
import { adminReady, isAdmin } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { Editor, Login } from "./Editor";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const inside = await isAdmin();
  return (
    <div className="admin">
      <header><a href="/" aria-label="Back to the website"><Logo /></a></header>
      <main>
        {inside ? <Editor /> : adminReady() ? <Login /> : (
          <div className="form"><h1>Admin is locked</h1><p>Add an environment variable named <code>ADMIN_PASSWORD</code> with at least 12 characters, then restart or redeploy. The README has the steps.</p></div>
        )}
      </main>
    </div>
  );
}
