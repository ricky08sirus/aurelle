export type FaqItem = { question: string; answer: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "products",
    title: "Products & usage",
    items: [
      {
        question: "What types of protein does Aurelle offer?",
        answer:
          "We offer whey protein, whey isolate, whey concentrate, plant protein, casein protein and mass gainer, in a range of flavours and pack sizes. You can browse everything on our home page.",
      },
      {
        question: "Which protein is right for me?",
        answer:
          "Whey protein suits most people looking to add protein to their daily diet. Whey isolate is more filtered, so it is lower in lactose and carbohydrates. Plant protein is a dairy-free option. Casein digests slowly and is often taken in the evening. A mass gainer adds extra calories for people who want to gain weight. If you are unsure, message us and we will help you choose.",
      },
      {
        question: "How do I take protein powder?",
        answer:
          "Mix one serving (the scoop size is printed on the label) with water, milk or a milk alternative, and shake or blend until smooth. You can have it after a workout or at any time of day to help meet your daily protein needs. Always follow the directions on the pack.",
      },
      {
        question: "Is plant protein suitable for vegans?",
        answer:
          "Our plant protein is made from plant-based protein sources. Please read the ingredient list and allergen information on the pack before buying, especially if you follow a strict vegan diet or have food allergies.",
      },
      {
        question: "Do your products contain allergens?",
        answer:
          "Whey, isolate, concentrate and casein products are made from milk. Some products may also contain or be made alongside soy, nuts or gluten. The full ingredient and allergen list is printed on every pack, so please check it before use.",
      },
      {
        question: "How should I store my protein powder?",
        answer:
          "Keep the tub tightly closed in a cool, dry place away from direct sunlight and moisture. Use a dry scoop, and finish the tub before the best-before date printed on the pack.",
      },
    ],
  },
  {
    id: "orders",
    title: "Orders & delivery",
    items: [
      {
        question: "How long does delivery take?",
        answer:
          "Most orders are delivered within 3 to 7 business days, depending on your location. Metro cities are usually faster. You will see an estimated delivery date at checkout.",
      },
      {
        question: "How can I track my order?",
        answer:
          "Once your order is shipped, we send you an email or SMS with a tracking link. You can also check your order status from your account.",
      },
      {
        question: "Can I change or cancel my order?",
        answer:
          "You can change or cancel an order before it is shipped. Contact us as soon as possible with your order number, and we will help. Once an order has been dispatched, it cannot be cancelled.",
      },
      {
        question: "Do you deliver outside India?",
        answer:
          "At the moment we deliver only within India. If we start shipping internationally, we will announce it on our website.",
      },
    ],
  },
  {
    id: "payments",
    title: "Payments & returns",
    items: [
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept UPI, debit and credit cards, net banking and popular wallets. Cash on delivery may be available for selected pin codes, and you will see it at checkout if it applies to your address.",
      },
      {
        question: "Is my payment information secure?",
        answer:
          "Payments are processed through a secure payment gateway. We do not store your card details on our website.",
      },
      {
        question: "What is your return and refund policy?",
        answer:
          "If your order arrives damaged, defective or incorrect, contact us within 48 hours of delivery with your order number and photos of the product and packaging, and we will arrange a replacement or refund. For hygiene and safety reasons, opened or used supplements cannot be returned. Approved refunds are sent to your original payment method within 5 to 7 business days.",
      },
    ],
  },
  {
    id: "health",
    title: "Health & safety",
    items: [
      {
        question: "Is protein powder safe for everyone?",
        answer:
          "Protein powder is a food supplement and suits most healthy adults as part of a balanced diet. If you are pregnant or breastfeeding, under 18, have a medical condition (for example kidney or liver problems), or take medication, speak to your doctor before using any supplement.",
      },
      {
        question: "Will protein powder replace my meals?",
        answer:
          "No. Protein powder is meant to supplement a balanced diet, not replace whole foods or meals. Results also depend on your overall diet, training and lifestyle.",
      },
    ],
  },
];

export const allFaqs: FaqItem[] = faqGroups.flatMap((g) => g.items);