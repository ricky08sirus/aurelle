import type { LucideIcon } from "lucide-react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";

type Item = {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
};

const items: Item[] = [
  {
    icon: Mail,
    label: "Email us",
    value: siteConfig.email,
    href: `mailto:${siteConfig.email}`,
  },
  {
    icon: Phone,
    label: "Call us",
    value: siteConfig.phone,
    href: `tel:${siteConfig.phone.replace(/\s/g, "")}`,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Chat with our team",
    href: `https://wa.me/${siteConfig.whatsapp}`,
  },
  { icon: Clock, label: "Support hours", value: siteConfig.hours },
  { icon: MapPin, label: "Visit us", value: siteConfig.address },
];

export function ContactInfo() {
  return (
    <ul className="space-y-4">
      {items.map(({ icon: Icon, label, value, href }) => {
        const body = (
          <>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent/15 text-navy">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs tracking-wider text-neutral-500 uppercase">
                {label}
              </span>
              <span className="mt-0.5 block text-sm font-medium text-navy">
                {value}
              </span>
            </span>
          </>
        );

        const base =
          "flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4";

        return (
          <li key={label}>
            {href ? (
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className={`${base} transition hover:border-accent hover:shadow-sm`}
              >
                {body}
              </a>
            ) : (
              <div className={base}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}