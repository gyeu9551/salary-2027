import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard — scenario board",
  description: "Your saved Finboard scenarios: reopen, duplicate, compare and delete calculations stored in your browser.",
};

export default function DashboardPage() {
  return <DashboardClient />;
}
