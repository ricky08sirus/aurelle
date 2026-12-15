import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/sections/faq-list";
import { allFaqs, faqGroups } from "@/lib/faqs";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Aurelle protein powders: choosing a protein, how to use it, delivery, payments, returns and more.",
  alternates: { canonical: "/faq" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  url: `${siteConfig.url}/faq`,
  mainEntity: allFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function FaqPage() {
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
            FAQ
          </p>
          <h1 className="mt-4 font-heading text-4xl text-navy sm:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-neutral-600">
            Everything you need to know about choosing, using and ordering
            Aurelle protein.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <FaqList groups={faqGroups} />

        <div className="mt-14 rounded-2xl bg-navy px-6 py-8 text-center text-white">
          <h2 className="font-heading text-xl">Still have a question?</h2>
          <p className="mt-2 text-sm text-white/70">
            Our team is happy to help with anything not covered here.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-block rounded-full bg-white px-6 py-2.5 text-sm font-medium text-navy transition hover:bg-white/90"
          >
            Contact us
          </Link>
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-neutral-400">
          Statements on this page have not been evaluated as medical advice.
          Our products are food supplements and are not intended to diagnose,
          treat, cure or prevent any disease.
        </p>
      </section>
    </main>
  );
}