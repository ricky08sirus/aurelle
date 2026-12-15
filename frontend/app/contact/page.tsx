import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/sections/contact-form";
import { ContactInfo } from "@/components/sections/contact-info";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Questions about an order or our protein powders? Reach the Aurelle team by email, phone, WhatsApp or the contact form.",
  alternates: { canonical: "/contact" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: `Contact ${siteConfig.name}`,
  url: `${siteConfig.url}/contact`,
  mainEntity: {
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteConfig.email,
      telephone: siteConfig.phone,
      areaServed: "IN",
      availableLanguage: ["English"],
    },
  },
};

export default function ContactPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="bg-accent/10">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-xs font-medium tracking-[0.3em] text-accent uppercase">
            Contact us
          </p>
          <h1 className="mt-4 font-heading text-4xl text-navy sm:text-5xl">
            We&rsquo;d love to hear from you
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-neutral-600">
            Questions about an order, a product, or which protein is right for
            you? Send us a message and we&rsquo;ll reply within 24 hours.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="mb-5 font-heading text-2xl text-navy">
              Get in touch
            </h2>
            <ContactInfo />
          </div>
          <div className="lg:col-span-3">
            <h2 className="mb-5 font-heading text-2xl text-navy">
              Send us a message
            </h2>
            <ContactForm />
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-2xl bg-navy px-6 py-8 text-center text-white sm:flex-row sm:text-left">
          <div>
            <h2 className="font-heading text-xl">Looking for a quick answer?</h2>
            <p className="mt-1 text-sm text-white/70">
              Most questions about orders, shipping and products are covered in
              our FAQ.
            </p>
          </div>
          <Link
            href="/faq"
            className="shrink-0 rounded-full bg-white px-6 py-2.5 text-sm font-medium text-navy transition hover:bg-white/90"
          >
            Read the FAQ
          </Link>
        </div>
      </section>
    </main>
  );
}

