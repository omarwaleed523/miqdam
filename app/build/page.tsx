import Build from "./view.tsx";

export const metadata = { title: "Pick a set" };
export default async function Page({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  return <Build testers={(await searchParams).set === "testers"} />;
}
