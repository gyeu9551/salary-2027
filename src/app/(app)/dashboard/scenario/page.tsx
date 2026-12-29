import type { Metadata } from "next";
import { ScenarioDetailClient } from "@/components/scenario-detail-client";

export const metadata: Metadata = {
  title: "Scenario detail",
  description: "The full breakdown of a saved Finboard scenario: headline metrics, charts and the inputs used.",
};

export default function ScenarioDetailPage() {
  return <ScenarioDetailClient />;
}
