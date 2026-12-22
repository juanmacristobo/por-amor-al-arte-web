import type { TextosLegales } from "./tipos";

export const en: TextosLegales = {
  terminos: {
    titulo: "Terms and conditions",
    bajada: "The rules for buying on this site, in plain words. You accept them by ticking the box when you buy; just browsing doesn't mean you accept anything.",
    secciones: [
      {
        titulo: "What is sold here",
        parrafos: [
          "Crochet patterns in PDF and recorded courses. They are digital products: nothing is sent by post. Some patterns are free.",
          "In-person classes are not sold on the site: they are arranged on WhatsApp.",
        ],
      },
      {
        titulo: "Prices and payment",
        parrafos: [
          "Prices are in Argentine pesos and are final. Some products also have a price in US dollars, to pay from other countries with PayPal.",
          "You can pay by bank transfer, in cash or with PayPal, depending on the product. The price that counts is the one you see when you buy.",
        ],
      },
      {
        titulo: "When you get what you bought",
        parrafos: [
          "Payments are confirmed by hand. Once I confirm that yours has arrived, the pattern or course is unlocked in your account, under “My purchases”.",
          "Access is for your account only and has no expiry date. Patterns can be downloaded and carry your email as a watermark.",
        ],
      },
      {
        titulo: "Personal use",
        parrafos: [
          "Patterns and courses are for your personal use. They may not be resold, published or shared, in whole or in part. Accounts may not be shared either.",
        ],
      },
      {
        id: "devoluciones",
        titulo: "Cancellations and refunds",
        parrafos: [
          "You have 10 calendar days to change your mind, without giving a reason, as long as you haven't opened or downloaded what you bought. The period starts when your access is unlocked. Use the cancellation button at the bottom of every page, and you get back everything you paid.",
          "Once you have opened or downloaded the pattern or course, there is no refund for changing your mind, because the digital content has already been used (Argentine Disposición 954/2025, art. 3, and Civil and Commercial Code, art. 1116). The site records the date you first open and download it.",
          "This does not limit your rights if the product is faulty.",
        ],
      },
      {
        titulo: "If something is wrong",
        parrafos: [
          "If the file won't open, is incomplete, a video doesn't work or it isn't what the description said, write to me, even if you have already opened it. You can choose to have it fixed, get an equivalent product or get your money back.",
        ],
      },
      {
        titulo: "How refunds are made",
        parrafos: ["By the same method you paid with and at no cost to you. Once refunded, the product is no longer available in your account."],
      },
      {
        titulo: "Questions and complaints",
        parrafos: ["I answer them myself, through the contact details under “Who is selling”. If we can't reach an agreement, you can file a complaint with the consumer protection authority."],
      },
      {
        titulo: "Changes to these terms",
        parrafos: ["If they change, the new ones only apply to purchases you make afterwards. Earlier purchases keep the terms you accepted."],
      },
      {
        titulo: "Applicable law",
        parrafos: [
          "Argentine law applies. If there is a lawsuit, you can bring it in the courts where you live. If you live in another country, you keep the protection of your country's consumer laws.",
          "These terms are available in Spanish, English and Italian. If they differ, the Spanish version applies, unless the law of your country says otherwise.",
        ],
      },
    ],
  },
  privacidad: {
    titulo: "Privacy policy",
    bajada: "What data this site keeps about you, why, and how to ask for it to be corrected or deleted.",
    secciones: [
      {
        titulo: "What data is kept",
        parrafos: ["Only what the site needs to work:"],
        lista: [
          "Your account: email and, if you add it, your name.",
          "Your purchases: product, price, payment method, date, the note you leave when you report a payment and the terms you accepted.",
          "Use of what you bought: the date you first open and download it.",
          "Email news: your address, if you subscribe.",
          "Cancellation requests: the email and order number you write.",
          "Technical connection data, such as your IP address, which the services hosting the site process for security.",
        ],
      },
      {
        titulo: "What is not kept",
        parrafos: ["The site never asks for or stores card details or bank passwords. Payments are made at your bank or on PayPal."],
      },
      {
        titulo: "What it is used for",
        parrafos: [
          "To give you access to what you bought, confirm payments, answer questions, handle refunds and complaints, and send you news if you asked for it. The date you open a purchase is used to know whether a refund applies and as proof of delivery. Your email appears as a watermark on the patterns you buy.",
          "Your data is not sold or used for other people's advertising.",
        ],
      },
      {
        titulo: "If you prefer not to give your data",
        parrafos: ["You can browse the site without giving any. Your email is required to buy, because without it you can't be given access; the payment note is optional. If the email is misspelled, you won't get any messages."],
      },
      {
        titulo: "Who it is shared with",
        parrafos: ["With the services that run the site, and only for that. Some store data outside Argentina, for example in the United States:"],
        lista: [
          "Cloudflare: hosts the site, the database and the files.",
          "Clerk: handles accounts and login.",
          "Resend: sends the emails.",
          "YouTube: shows the videos. It receives data about your connection when you open a page with a video.",
          "WhatsApp and PayPal: only if you choose to use them. Each has its own policy.",
        ],
      },
      {
        titulo: "Cookies",
        parrafos: ["The site only uses the cookies needed to keep you logged in. It uses no advertising or analytics cookies. Videos are shown with the YouTube version that avoids tracking cookies until you press play."],
      },
      {
        titulo: "How long it is kept",
        parrafos: ["Account data, for as long as you have the account. Purchase data, for as long as needed to give you access and meet legal obligations. Your news subscription, until you unsubscribe with the link in every email."],
      },
      {
        titulo: "Your rights",
        parrafos: ["You can ask, free of charge, to see, correct, update or delete your data, through the contact details under “Who is responsible for the data”. Free access can be requested every six months, or sooner if you have a legitimate interest (Argentine Law 25.326, art. 14)."],
      },
    ],
  },
};
