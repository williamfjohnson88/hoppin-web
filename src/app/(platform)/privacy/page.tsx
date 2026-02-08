import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Hoppin",
  description: "Hoppin Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
        Privacy Policy
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Last updated: February 2, 2026
      </p>

      <div className="prose prose-zinc max-w-none dark:prose-invert">
        <h2>1. Introduction</h2>
        <p>
          Hoppin (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is
          committed to protecting your privacy. This Privacy Policy explains how
          we collect, use, disclose, and safeguard your information when you use
          our live-streaming platform (&quot;the Service&quot;).
        </p>

        <h2>2. Information We Collect</h2>
        <h3>Information You Provide</h3>
        <ul>
          <li>
            <strong>Account information:</strong> When you create an account, we
            collect your name, email address, and profile information.
          </li>
          <li>
            <strong>Content:</strong> We collect content you create, including
            stream titles, descriptions, chat messages, and profile data.
          </li>
          <li>
            <strong>Communications:</strong> When you contact us, we collect the
            information you provide in your messages.
          </li>
        </ul>

        <h3>Information Collected Automatically</h3>
        <ul>
          <li>
            <strong>Usage data:</strong> We collect information about how you
            interact with the Service, including pages viewed, streams watched,
            and features used.
          </li>
          <li>
            <strong>Device information:</strong> We collect information about the
            device you use to access the Service, including device type, operating
            system, and browser type.
          </li>
          <li>
            <strong>Log data:</strong> Our servers automatically record
            information when you use the Service, including your IP address,
            access times, and referring URLs.
          </li>
        </ul>

        <h2>3. How We Use Your Information</h2>
        <p>We use the information we collect to:</p>
        <ul>
          <li>Provide, maintain, and improve the Service</li>
          <li>Create and manage your account</li>
          <li>
            Personalize your experience and deliver relevant content and
            recommendations
          </li>
          <li>
            Communicate with you about the Service, including updates and
            notifications
          </li>
          <li>Monitor and analyze usage patterns and trends</li>
          <li>Detect, prevent, and address technical issues and abuse</li>
        </ul>

        <h2>4. Sharing of Information</h2>
        <p>
          We do not sell your personal information. We may share your information
          in the following circumstances:
        </p>
        <ul>
          <li>
            <strong>Public profile:</strong> Your username, display name, avatar,
            and stream content are publicly visible.
          </li>
          <li>
            <strong>Service providers:</strong> We may share information with
            third-party service providers who help us operate the Service.
          </li>
          <li>
            <strong>Legal requirements:</strong> We may disclose information if
            required by law or in response to valid legal processes.
          </li>
        </ul>

        <h2>5. Data Security</h2>
        <p>
          We implement appropriate technical and organizational measures to
          protect your personal information against unauthorized access,
          alteration, disclosure, or destruction. However, no method of
          transmission over the Internet is 100% secure.
        </p>

        <h2>6. Data Retention</h2>
        <p>
          We retain your information for as long as your account is active or as
          needed to provide the Service. You may request deletion of your account
          and associated data at any time.
        </p>

        <h2>7. Your Rights</h2>
        <p>Depending on your location, you may have the right to:</p>
        <ul>
          <li>Access the personal information we hold about you</li>
          <li>Request correction of inaccurate information</li>
          <li>Request deletion of your information</li>
          <li>Object to or restrict processing of your information</li>
          <li>Data portability</li>
        </ul>

        <h2>8. Cookies</h2>
        <p>
          We use cookies and similar technologies to maintain your session,
          remember your preferences, and analyze usage of the Service. You can
          control cookie preferences through your browser settings.
        </p>

        <h2>9. Children&apos;s Privacy</h2>
        <p>
          The Service is not intended for children under the age of 13. We do not
          knowingly collect personal information from children under 13. If we
          become aware that we have collected information from a child under 13,
          we will take steps to delete that information.
        </p>

        <h2>10. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. We will notify you
          of any material changes by posting the new policy on this page and
          updating the &quot;Last updated&quot; date.
        </p>

        <h2>11. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us
          at <a href="mailto:privacy@hoppin.com">privacy@hoppin.com</a>.
        </p>
      </div>
    </div>
  );
}
