import type { Metadata } from "next";
import { NewScenarioClient } from "@/components/new-scenario-client";

export const metadata: Metadata = {
  title: "New scenario",
  description: "Build a Finboard scenario: pick a calculator, adjust the inputs, name it and save it to your board.",
};

export default function NewScenarioPage() {
  return <NewScenarioClient />;
}
