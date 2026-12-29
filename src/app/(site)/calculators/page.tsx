import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorHub } from "@/components/calculator-hub";
import { PageHeader } from "@/components/ui/typography";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Calculator hub",
  description:
    "Browse all ten Finboard calculators — take-home pay, freelance tax, loan & mortgage, savings & runway, income tax brackets, VAT, retirement, invoice, currency and compound interest.",
};

export default function CalculatorsPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Calculator hub"
        title="Ten calculators. One place to start."
        description="Search by name or filter by category. Every calculator runs in your browser and can be saved to your scenario board in one click."
        actions={
          <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "md" })}>
            <Icon name="grid" size={15} />
            Open dashboard
          </Link>
        }
      />
      <CalculatorHub />
    </div>
  );
}
