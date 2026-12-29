import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Finboard handles data: everything stays in your browser.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated="December 29, 2026"
      intro="Finboard has no backend. The numbers you enter and the scenarios you save never leave your device."
      sections={[
        {
          heading: "1. What we collect",
          paragraphs: [
            "Nothing. Finboard is a static website: there are no accounts in this version, no analytics scripts and no server that receives the values you enter into a calculator.",
            "If you deploy the template with your own analytics, billing or authentication provider, that provider becomes a data processor under your own privacy policy.",
          ],
        },
        {
          heading: "2. What stays in your browser",
          paragraphs: [
            "Scenarios you save are stored in your browser's localStorage under the key finboard.scenarios.v1. Your theme preference is stored under finboard.theme.",
            "Both are readable only on this site and in this browser. Clearing site data, or using the Reset board button in Settings, deletes them permanently.",
          ],
        },
        {
          heading: "3. Cookies",
          paragraphs: [
            "Finboard sets no cookies. The theme and scenario storage use localStorage, not cookies, and are never transmitted to a server.",
          ],
        },
        {
          heading: "4. Your choices",
          paragraphs: [
            "You can delete individual scenarios from the dashboard, delete all of them from Settings, or clear site data in your browser settings at any time. There is no copy of your data anywhere else.",
          ],
        },
        {
          heading: "5. Contact",
          paragraphs: [
            "Questions about this policy can be sent through the contact page. For template buyers, replace this page with your own policy before publishing your product.",
          ],
        },
      ]}
    />
  );
}
