import type { Metadata } from "next";

import { Footer } from "@/app/components/Footer";
import { PolicyPage } from "@/app/components/PolicyPage";

export const metadata: Metadata = {
  title: "Digital Delivery Policy | Rainfall",
  description: "How Rainfall delivers Pro membership access and digital workspace features after payment confirmation.",
};

const sections = [
  {
    title: "1. Digital delivery only",
    body: [
      "Rainfall is a software and AI workspace. All memberships, features, documents, diagrams, templates, and connected-app workflows are delivered digitally.",
      "No physical goods are sold or shipped through Rainfall, so shipping charges, courier tracking, and physical delivery timelines do not apply.",
    ],
  },
  {
    title: "2. When access is delivered",
    body: [
      "Free workspace access is available after account creation. Paid Rainfall Pro access is delivered after payment confirmation.",
      "Most successful payments update membership access immediately. Some payments may briefly show as processing until the payment provider confirms the final status.",
    ],
  },
  {
    title: "3. What Pro delivery includes",
    body: [
      "A confirmed Pro membership unlocks the paid workspace features available for the selected plan, such as higher limits, uploads, templates, advanced documentation workflows, and connected-app features where available.",
      "Plan features can change as Rainfall improves. The membership page describes the current plan positioning and feature set.",
    ],
  },
  {
    title: "4. Delivery issues",
    body: [
      "If payment is successful but Pro access does not appear in your workspace, report the issue with your account email, plan, payment time, and Razorpay payment id if available.",
      "Rainfall support will use account and payment records to verify the transaction and update access where appropriate.",
    ],
  },
  {
    title: "5. Invoices and confirmation",
    body: [
      "Payment and membership records are associated with your Rainfall account for support and account history.",
      "If you need help with billing confirmation, invoice details, or membership status, contact support through the Report an Issue page.",
    ],
  },
  {
    title: "6. Contact",
    body: [
      "Digital delivery questions can be sent to hello@rainfall.dev or submitted through the Report an Issue page.",
    ],
  },
];

export default function DeliveryPage() {
  return (
    <>
      <PolicyPage
        eyebrow="Digital Delivery Policy"
        title="How Rainfall delivers Pro access and digital workspace features."
        intro="Rainfall is delivered online. This policy explains when membership access becomes available and what to do if payment and workspace access do not match."
        updated="June 15, 2026"
        summary={[
          "Rainfall is a digital software product with no physical shipping.",
          "Pro access is delivered after payment confirmation.",
          "Most successful payments update the workspace immediately.",
          "Delivery issues can be reported with account and payment details.",
        ]}
        sections={sections}
      />
      <Footer />
    </>
  );
}
