import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Hoppin",
  description: "Hoppin Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
        Terms of Service
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Last updated: February 2, 2026
      </p>

      <div className="prose prose-zinc max-w-none dark:prose-invert">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using Hoppin (&quot;the Service&quot;), you agree to be
          bound by these Terms of Service (&quot;Terms&quot;). If you do not
          agree to these Terms, do not use the Service.
        </p>

        <h2>2. Description of Service</h2>
        <p>
          Hoppin is a live-streaming platform that enables creators to broadcast
          live content and viewers to discover and watch live streams. The
          Service is provided free of charge and may include features such as
          live video streaming, chat, creator profiles, and content discovery.
        </p>

        <h2>3. User Accounts</h2>
        <p>
          You may be required to create an account to access certain features of
          the Service. You are responsible for maintaining the confidentiality of
          your account credentials and for all activities that occur under your
          account. You agree to notify us immediately of any unauthorized use of
          your account.
        </p>

        <h2>4. User Conduct</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Use the Service for any unlawful purpose</li>
          <li>
            Upload, post, or transmit content that is harmful, threatening,
            abusive, harassing, defamatory, or otherwise objectionable
          </li>
          <li>
            Impersonate any person or entity or falsely represent your
            affiliation with a person or entity
          </li>
          <li>
            Interfere with or disrupt the Service or servers or networks
            connected to the Service
          </li>
          <li>
            Attempt to gain unauthorized access to any portion of the Service
          </li>
        </ul>

        <h2>5. Content</h2>
        <p>
          You retain ownership of content you create and share on Hoppin. By
          posting content, you grant Hoppin a non-exclusive, royalty-free,
          worldwide license to use, display, reproduce, and distribute your
          content in connection with the Service.
        </p>

        <h2>6. Intellectual Property</h2>
        <p>
          The Service and its original content, features, and functionality are
          owned by Hoppin and are protected by international copyright,
          trademark, patent, trade secret, and other intellectual property laws.
        </p>

        <h2>7. Termination</h2>
        <p>
          We may terminate or suspend your account and access to the Service at
          our sole discretion, without prior notice, for conduct that we believe
          violates these Terms or is harmful to other users, us, or third
          parties, or for any other reason.
        </p>

        <h2>8. Disclaimer of Warranties</h2>
        <p>
          The Service is provided &quot;as is&quot; and &quot;as available&quot;
          without warranties of any kind, either express or implied. We do not
          warrant that the Service will be uninterrupted, secure, or error-free.
        </p>

        <h2>9. Limitation of Liability</h2>
        <p>
          In no event shall Hoppin be liable for any indirect, incidental,
          special, consequential, or punitive damages arising out of or related
          to your use of the Service.
        </p>

        <h2>10. Changes to Terms</h2>
        <p>
          We reserve the right to modify these Terms at any time. We will notify
          users of any material changes by posting the new Terms on this page.
          Your continued use of the Service after any changes constitutes
          acceptance of the new Terms.
        </p>

        <h2>11. Contact</h2>
        <p>
          If you have any questions about these Terms, please contact us at{" "}
          <a href="mailto:legal@hoppin.com">legal@hoppin.com</a>.
        </p>
      </div>
    </div>
  );
}
