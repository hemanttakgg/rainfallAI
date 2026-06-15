import type { Metadata } from "next";

import { Footer } from "@/app/components/Footer";
import { PolicyPage } from "@/app/components/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Rainfall",
  description: "How Rainfall handles account data, workspace content, integrations, billing records, and support information.",
};

const sections = [
  {
    title: "1. Information we collect",
    body: [
      "Rainfall may collect account information such as name, email address, profile image, authentication identifiers, and membership status.",
      "We also process workspace content you provide, including prompts, generated documents, diagrams, templates, uploaded files, code snippets, integration metadata, and support messages.",
    ],
  },
  {
    title: "2. Billing information",
    body: [
      "Payments are processed through Razorpay. Rainfall stores payment records needed for membership access, support, reconciliation, invoices, and account history.",
      "Rainfall does not store full card numbers, UPI credentials, banking passwords, or other sensitive payment credentials.",
    ],
  },
  {
    title: "3. How we use information",
    body: [
      "We use information to provide the Rainfall workspace, authenticate users, generate AI output, operate integrations, process memberships, send service notices, improve reliability, and respond to support requests.",
      "We may use diagnostic and usage data to debug issues, monitor abuse, protect accounts, and understand product performance.",
    ],
  },
  {
    title: "4. AI processing",
    body: [
      "Prompts, source material, generated output, and selected workspace context may be processed by AI service providers to produce documentation, visualizations, and answers.",
      "You should avoid submitting sensitive personal data, regulated information, or confidential material unless your organization is comfortable processing it through the Rainfall workflow.",
    ],
  },
  {
    title: "5. Connected apps",
    body: [
      "If you connect a third-party app such as Zoho CRM, Rainfall may process metadata and records made available through that integration to generate documentation and system context.",
      "You can disconnect integrations from the workspace where supported. Some historical records may remain in logs, generated output, or account history as needed for operation and support.",
    ],
  },
  {
    title: "6. Sharing with service providers",
    body: [
      "We share information with service providers that help operate Rainfall, including authentication, hosting, database, AI, email, analytics, payment, and support providers.",
      "We do not sell your personal information. We may disclose information if required by law, to protect the service, or to investigate abuse or security incidents.",
    ],
  },
  {
    title: "7. Retention",
    body: [
      "We keep information for as long as needed to provide the service, maintain account and billing records, comply with legal obligations, resolve disputes, and protect Rainfall from abuse.",
      "You can request account or data assistance by contacting support. Some data may need to be retained where required for billing, security, legal, or operational reasons.",
    ],
  },
  {
    title: "8. Security",
    body: [
      "Rainfall uses reasonable technical and organizational safeguards to protect account, workspace, billing, and integration data.",
      "No online service can guarantee perfect security. You should use a strong login method and limit uploaded content to material appropriate for the workspace.",
    ],
  },
  {
    title: "9. Children",
    body: [
      "Rainfall is intended for professional and business use. It is not directed to children, and users should not create accounts if they are not legally able to use the service.",
    ],
  },
  {
    title: "10. Contact",
    body: [
      "Privacy questions, data requests, and account concerns can be sent to hello@rainfall.dev or submitted through the Report an Issue page.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PolicyPage
        eyebrow="Privacy Policy"
        title="How Rainfall handles workspace, account, and billing data."
        intro="This policy explains what Rainfall collects, how that information is used, and how account, AI, integration, and payment data are handled."
        updated="June 15, 2026"
        summary={[
          "Rainfall processes account data, workspace content, generated output, integrations, and support messages.",
          "Payments are handled through Razorpay; Rainfall does not store sensitive payment credentials.",
          "AI providers may process prompts and selected context to generate docs, diagrams, and answers.",
          "Privacy and data requests can be sent to hello@rainfall.dev.",
        ]}
        sections={sections}
      />
      <Footer />
    </>
  );
}
