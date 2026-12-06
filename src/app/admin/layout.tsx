import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Document } from "@/components/layout/Document";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Document locale="ar">{children}</Document>;
}
