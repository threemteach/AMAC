import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@/assets/styles/globals.css";
import { NotFoundView } from "@/features/not-found/NotFoundView";

export const metadata: Metadata = {
  title: "Page Not Found | AMAC Group",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <NotFoundView />;
}
