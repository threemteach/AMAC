import type { Metadata } from "next";
import { getCmsDefaults } from "@/data/cms-defaults";
import { AdminPage } from "@/pages-ui/AdminPage";

export const metadata: Metadata = {
  title: "AMAC | Content Studio",
  robots: { index: false, follow: false },
  alternates: {},
};

export default function Page() {
  return <AdminPage initial={getCmsDefaults()} />;
}
