import { ChevronDown } from "lucide-react";
import type { FaqGroup } from "@/lib/faqs";

export function FaqList({ groups }: { groups: FaqGroup[] }) {
  return (
    <div className="space-y-12">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`faq-${group.id}`}>
          <h2
            id={`faq-${group.id}`}
            className="font-heading text-2xl text-navy"
          >
            {group.title}
          </h2>

          <div className="mt-5 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
            {group.items.map((item) => (
              <details key={item.question} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-medium text-navy [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown
                    className="size-4 shrink-0 text-neutral-400 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-neutral-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}