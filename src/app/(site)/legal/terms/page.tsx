import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for using the Finboard template and its calculators.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      updated="December 29, 2026"
      intro="These terms describe what Finboard is, what the calculators may be used for, and the limits of the template's liability."
      sections={[
        {
          heading: "1. What Finboard is",
          paragraphs: [
            "Finboard is a website template that provides financial calculators and a browser-based scenario board. All names, businesses, figures and scenarios shown on this site are fictional sample data.",
            "Outputs are estimates produced by formulas documented on each calculator page. Finboard is not a financial adviser, tax adviser or law firm, and nothing on this site is financial, tax or legal advice.",
          ],
        },
        {
          heading: "2. License for the template",
          paragraphs: [
            "A Finboard license grants one end product per purchase. You may change the brand, colours, copy and calculators, and deploy the result commercially.",
            "You may not resell, sublicense or redistribute the template source as a template, starter kit or UI kit, whether modified or not.",
          ],
        },
        {
          heading: "3. Acceptable use",
          paragraphs: [
            "You are responsible for the numbers you enter and for checking outputs before relying on them. In particular, tax tables and currency rates shipped with the template are sample data and must be verified or replaced before production use.",
          ],
        },
        {
          heading: "4. No warranty",
          paragraphs: [
            "The template is provided on an \"as is\" basis, without warranties of any kind, express or implied, including fitness for a particular purpose or accuracy of calculations.",
            "To the maximum extent permitted by law, Finboard and its authors are not liable for any indirect or consequential loss arising from use of the template or reliance on its outputs.",
          ],
        },
        {
          heading: "5. Changes",
          paragraphs: [
            "These terms may be updated as the template evolves. The date above shows the latest revision. Continued use of the template after a revision constitutes acceptance of the updated terms.",
          ],
        },
      ]}
    />
  );
}
