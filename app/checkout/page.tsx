import { paymobEnabled } from "@/lib/paymob.ts";
import { dbAvailable } from "@/lib/db.ts";
import Form from "./form.tsx";

export const dynamic = "force-dynamic";
export default function Page() {
  return <Form instapay={process.env.INSTAPAY_ADDRESS ?? ""} paymob={paymobEnabled()} open={dbAvailable()} />;
}
