import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "aly_admin";
const HOURS = 8;
const password = () => {
  const p = process.env.ADMIN_PASSWORD ?? "";
  return p.length >= 12 ? p : null;
};

export const adminReady = () => password() !== null;
const sign = (msg: string, key: string) => createHmac("sha256", `alysoltech:${key}`).update(msg).digest("hex");
const same = (a: string, b: string) => {
  const x = createHmac("sha256", "cmp").update(a).digest(), y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
};

export const checkPassword = (given: string) => {
  const p = password();
  return p !== null && same(given, p);
};

export async function startSession() {
  const exp = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp, password()!)}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: HOURS * 3600,
  });
}
export async function endSession() {
  (await cookies()).delete(COOKIE);
}
export async function isAdmin() {
  const p = password();
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(p && exp && sig && Number(exp) > Date.now() && same(sig, sign(exp, p)));
}
