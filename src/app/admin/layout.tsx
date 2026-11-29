import type { ReactNode } from "react";
import { Document } from "@/components/layout/Document";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Document locale="ar">{children}</Document>;
}
