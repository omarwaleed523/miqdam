import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const password = () => (process.env.ADMIN_PASSWORD?.length ?? 0) >= 10 ? process.env.ADMIN_PASSWORD! : null;
const sign = (v: string) => createHmac("sha256", password()!).update(v).digest("hex");
export const safeEqual = (a: string, b: string) => {
  const x = createHmac("sha256", "cmp").update(a).digest(), y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
};
export const adminConfigured = () => !!password();
export const checkPassword = (v: string) => !!password() && safeEqual(v, password()!);
export function newSession() { const exp = String(Date.now() + 8 * 3600_000); return `${exp}.${sign(exp)}`; }
export async function isAdmin() {
  const [exp, mac] = ((await cookies()).get("admin")?.value ?? "").split(".");
  return !!password() && !!mac && Number(exp) > Date.now() && safeEqual(mac, sign(exp));
}
