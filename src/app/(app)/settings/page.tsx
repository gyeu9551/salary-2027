import type { Metadata } from "next";
import { SettingsClient } from "@/components/settings-client";

export const metadata: Metadata = {
  title: "Settings",
  description: "Appearance, display currency and locale, workspace profile, local data and rate tables for Finboard.",
};

export default function SettingsPage() {
  return (
    <div>
      <header className="border-b border-line pb-6">
        <p className="eyebrow mb-2">Settings</p>
        <h1 className="display-md text-ink">Preferences</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">Appearance, currency and locale, workspace details and the data stored in your browser.</p>
      </header>
      <div className="mt-8">
        <SettingsClient />
      </div>
    </div>
  );
}
