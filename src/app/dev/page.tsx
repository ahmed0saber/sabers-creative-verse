import type { Metadata } from "next";
import DevMode from "@/components/modes/DevMode";

export const metadata: Metadata = { title: "Dev Mode" };

export default function DevPage() {
  return <DevMode />;
}
