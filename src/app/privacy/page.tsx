import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-12"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>

        <div className="flex items-center gap-4 mb-10">
          <Image src="/flub-icon.png" alt="Flub" width={48} height={48} className="rounded-xl" />
          <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
        </div>

        <p className="text-muted-foreground mb-12">
          <strong className="text-foreground">Effective Date:</strong> September 20, 2026
        </p>

        <div className="space-y-10 text-[15px] leading-relaxed">
          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">1. Introduction</h2>
            <p className="text-muted-foreground">
              Welcome to Flub. We respect your privacy and are committed to protecting your personal data. This Privacy
              Policy explains how we collect, use, and safeguard your information when you use our application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">2. Information We Collect</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong className="text-foreground">Account Information:</strong> We collect your username, email address, and profile avatar when you sign up using OAuth or standard login.</li>
              <li><strong className="text-foreground">Content:</strong> Messages, attachments, channels, and servers you create or participate in.</li>
              <li><strong className="text-foreground">Usage Data:</strong> Bookmarks, pinned messages, reactions, read receipts, and general app usage to improve user experience.</li>
              <li><strong className="text-foreground">Integrations:</strong> If you link third-party services (e.g., Slack, GitHub, Notion), we securely store the respective API access tokens.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">3. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>To provide, maintain, and improve the Flub platform.</li>
              <li>To communicate with you regarding updates, security alerts, and support messages.</li>
              <li>To enforce our terms, conditions, and policies (e.g., moderation tools and role management).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">4. Data Security</h2>
            <p className="text-muted-foreground">
              We implement strong security measures, including encryption and secure token management via Cloudflare
              Workers, to protect your personal data from unauthorized access, alteration, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">5. Sharing Your Information</h2>
            <p className="text-muted-foreground">
              We do not sell your personal data. We only share information with third-party service providers strictly
              necessary to run the Flub application, or if required by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">6. Your Rights</h2>
            <p className="text-muted-foreground">
              You have the right to access, update, or delete your personal data. You can delete messages or your
              account entirely from the settings menu.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3 text-foreground">7. Contact Us</h2>
            <p className="text-muted-foreground">
              If you have any questions or concerns regarding this Privacy Policy, please contact the Flub support team.
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground italic">
          Flub &mdash; Built for seamless communication and collaboration.
        </div>
      </div>
    </div>
  );
}
