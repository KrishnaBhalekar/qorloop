/**
 * English site text. ar.ts must have the same shape (it is typed as Dict).
 * Lists line up by position with the icons/links in the components, so keep their order.
 */
export const en = {
  about: { title: "About us" },

  meta: {
    homeTitle: "Qorloop — All your marketplaces. One portal.",
    homeDescription:
      "Qorloop brings live orders from all your marketplaces into one portal, connects to your ERP, and lets you update stock and prices everywhere from the same place.",
    contactTitle: "Contact us — Qorloop",
    contactDescription: "Book a demo, get support or talk to the Qorloop team about your marketplaces.",
    termsTitle: "Terms and Conditions — Qorloop",
    termsDescription: "The terms for using the Qorloop website and service.",
    securityTitle: "Security — Qorloop",
    securityDescription: "How Qorloop protects your business data.",
    aboutTitle: "About us — Qorloop",
    aboutDescription: "About Qorloop, built in Qatar for restaurants, grocery and retail stores.",
  },

  lang: { label: "Language", current: "EN" },

  nav: {
    links: [
      { label: "Orders", href: "#orders" },
      { label: "Stock & pricing", href: "#stock" },
      { label: "Analytics", href: "#analytics" },
      { label: "ERP integration", href: "#erp" },
      { label: "Who it’s for", href: "#who" },
    ],
    home: "Qorloop home",
    login: "Log in",
    menu: "Menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    announcement: "Phase 1 is live for early partners in Qatar.",
    walkthrough: "Book a walkthrough",
  },

  bookDemo: "Book a demo",
  builtIn: "Built in Qatar",
  builtFor: "for restaurants, grocery and retail stores",

  hero: {
    badge: "Marketplace Operations Simplified",
    line1: "All your marketplaces.",
    line2: "One portal.",
    text: "Qorloop brings live orders from all your marketplaces into one portal, connects to your ERP, and lets you update stock and prices everywhere from the same place.",
    howItWorks: "See how it works",
  },

  logos: {
    tag: "INTEGRATES WITH",
    title: "Connected to the delivery apps you already sell on.",
    connected: "Connected",
    soon: "More marketplaces coming soon",
  },

  orders: {
    tag: "01 / LIVE ORDER INTEGRATION",
    title: "Every marketplace order, live, in one place.",
    text: "Orders from every marketplace you sell on land in Qorloop the moment the customer pays. Your team sees one queue, not a tablet for every app — so nothing gets missed and every order moves faster.",
    alt: "Live order queue in Qorloop",
    features: [
      { title: "Live order feed", text: "All platforms in one real-time screen, tagged by marketplace." },
      { title: "Never miss an order", text: "Sound and on-screen alerts for every new order." },
      { title: "No more tablet juggling", text: "One login for the whole team." },
      { title: "Full order details", text: "Items, customer notes, payment type and order time in one view." },
    ],
    check: "Fewer missed orders. Faster handling. Less stress at peak hours.",
  },

  stock: {
    tag: "02 / STOCK & PRICE CONTROL",
    title: "Update stock and prices once. Every marketplace follows.",
    text: "Change inventory and pricing in Qorloop and it updates on all your marketplaces — daily, from one portal. No logging into each platform, no out-of-stock items still showing online, no price mismatches between apps.",
    alt: "Inventory and pricing dashboard",
    features: [
      { title: "One update, all platforms", text: "Stock and price changes pushed to every connected marketplace." },
      { title: "Daily inventory sync", text: "Keep availability accurate every day." },
      { title: "Consistent pricing", text: "Same price everywhere, or set by marketplace when needed." },
      { title: "ERP or simple file", text: "Connect your ERP, or keep it simple with a file upload." },
    ],
    srOnly: "Fewer out-of-stock cancellations. Hours saved every week.",
  },

  analytics: {
    tag: "03 / DETAILED ANALYTICS & REPORTS",
    title: "See what’s really selling - across every platform.",
    text: "Qorloop turns your marketplace orders into clear dashboards and reports. Compare platforms, spot your best and worst sellers, and catch problems early — all without building spreadsheets.",
    alt: "Sales performance dashboard",
    channels: { title: "All channels, one view", text: "Total sales with a breakdown by each marketplace." },
    features: [
      { title: "Order and AOV trends", text: "Daily, weekly and monthly, plus busiest hours." },
      { title: "Product performance", text: "Top sellers, slow movers, category and brand results." },
      { title: "Cancellations & out-of-stock", text: "See what's being cancelled and what's going out of stock." },
      { title: "Ready-to-share reports", text: "Export to Excel for your team or accountant." },
    ],
    check: "Decisions based on data, not guesswork.",
  },

  erp: {
    tag: "CONNECTED OPERATIONS",
    title: "Your ERP and your marketplaces, finally talking to each other.",
    text: "Qorloop connects directly to your ERP. Stock, prices and cost prices flow from your ERP to every marketplace automatically, and marketplace sales flow back for complete reporting.",
    nodes: [
      { title: "Your ERP", sub: "Stock . Prices . Costs" },
      { title: "Qorloop", sub: "One connected portal" },
      { title: "Marketplaces", sub: "Orders . Sales" },
    ],
    strip: "Automatic daily sync · No double entry · No manual copying between systems",
    features: [
      { title: "ERP as your single source of truth", text: "Stock and prices come straight from your ERP and push to all marketplaces." },
      { title: "Daily automatic sync", text: "Inventory and pricing stay up to date without re-typing." },
      { title: "In-store + online in one view", text: "Combine in-store sales with marketplace sales in analytics." },
      { title: "Cost prices included", text: "ERP cost data enables accurate product-level reporting." },
      { title: "No ERP? No problem", text: "Upload an Excel file or use an automatic file drop (SFTP)." },
    ],
    closing: "One connected system from your stockroom to every customer’s screen.",
  },

  steps: {
    tag: "SIMPLE FROM DAY ONE",
    title: "Three steps to a more connected store.",
    text: "Get your marketplaces and your existing systems working together through one straightforward workflow.",
    items: [
      { title: "Connect", text: "Link your marketplace accounts and your ERP, if you have one." },
      { title: "Manage", text: "Receive live orders and update stock and prices from one portal." },
      { title: "Grow", text: "Use analytics and reports to sell more and waste less." },
    ],
  },

  eco: {
    tag: "ONE CONNECTED ECOSYSTEM",
    title: "Work with the tools you already use.",
    text: "Connect delivery marketplaces, your ERP or a simple spreadsheet — all through Qorloop.",
    items: ["Delivery Marketplace", "Your ERP", "Excel upload", "Automatic file drop"],
    soon: "More platforms coming soon.",
  },

  who: {
    tag: "MADE FOR YOUR DAY-TO-DAY",
    title: "Built for the way your business works.",
    text: "Whether you're managing a busy kitchen or thousands of products, keep every marketplace in sync.",
    items: [
      { title: "Restaurants", text: "Handle every delivery order from one live queue, even at peak hours." },
      { title: "Grocery stores", text: "Keep thousands of items' stock and prices accurate on every marketplace, every day." },
      { title: "Retail stores", text: "Sync your ERP with your marketplaces and see online and in-store sales together." },
    ],
  },

  cta: {
    tag: "YOUR NEXT SHIFT STARTS HERE",
    title: "Run every marketplace from one screen.",
    text: "See how Qorloop can bring your orders, stock, prices and reports together in one connected portal.",
    whatsapp: "Contact us on Whatsapp",
  },

  footer: {
    tagline: "One truth for every price and every shelf.",
    columns: [
      {
        title: "Product",
        links: [
          { label: "Dashboard and reports", href: "/#analytics" },
          { label: "Catalogue", href: "/#stock" },
          { label: "Marketplace Price", href: "/#stock" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "Contact us", href: "/contact" },
          { label: "About us", href: "/about" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Terms", href: "/terms" },
          { label: "Security", href: "/security" },
        ],
      },
    ],
    rights: "© 2026 Qorloop. All rights reserved.",
  },

  contact: {
    tag: "CONTACT US",
    titleA: "Let’s talk about",
    titleB: "your marketplaces.",
    intro: "Book a demo, get help with your account or explore a partnership. Send us a message and we’ll take it from there.",
    nextTitle: "WHAT HAPPENS NEXT",
    steps: [
      { title: "We read your message", text: "The Qorloop team reviews every enquiry personally." },
      { title: "We get in touch", text: "We contact you to find a time that suits you." },
      { title: "A walkthrough for your store", text: "See Qorloop with your marketplaces and your ERP in mind." },
    ],
    follow: "Follow us",
    socialOn: "Qorloop on {name}",
  },

  form: {
    title: "Send us a message",
    subtitle: "Fill in the form and the Qorloop team will get back to you.",
    firstName: "First name",
    lastName: "Last name",
    email: "Work email",
    emailPlaceholder: "you@company.com",
    phone: "Phone number",
    countryCode: "Country code",
    gulf: "Gulf",
    allCountries: "All countries",
    company: "Company name",
    reason: "Reason for contact",
    reasons: {
      demo: "Request a demo",
      support: "Technical support",
      partnership: "Partnership enquiry",
      other: "Other (please specify)",
    },
    specify: "Please specify",
    message: "Message",
    optional: "Optional",
    messagePlaceholder: "Tell us about your business and which marketplaces you sell on.",
    consentA: "By sending this form you agree to our",
    consentLink: "Terms",
    consentB: ". We only use your details to reply to you.",
    submit: "Send message",
    sending: "Sending…",
    thanks: "Thanks, {name}!",
    sentA: "Your message is on its way to the Qorloop team. We’ll get back to you at",
    sentB: ".",
    another: "Send another message",
    serverErrors: {
      generic: "Something went wrong. Please try again.",
      network: "We couldn't reach the server. Check your connection and try again.",
      check: "Please check the form.",
      tooMany: "Too many messages. Please try again in a few minutes.",
      unavailable: "Messages can't be sent right now. Please try again later.",
      failed: "We couldn't send your message. Please try again.",
    },
  },

  /** Field errors, shared by the form and /api/contact. */
  errors: {
    firstNameRequired: "Please enter your first name.",
    lastNameRequired: "Please enter your last name.",
    nameTooLong: "That name is too long.",
    emailRequired: "Please enter your work email.",
    emailInvalid: "Please enter a valid email address.",
    countryInvalid: "Please choose a country code.",
    phoneRequired: "Please enter your phone number.",
    phoneInvalid: "Please enter a valid phone number (digits only).",
    companyRequired: "Please enter your company name.",
    companyTooLong: "That company name is too long.",
    reasonRequired: "Please choose a reason for contact.",
    reasonOtherRequired: "Please tell us the reason.",
    reasonOtherTooLong: "Please keep this shorter.",
    messageTooLong: "Please keep your message under {max} characters.",
  },

  legal: {
    label: "LEGAL",
    updated: "Last updated:",
    back: "← Back to home",
  },
};

export type Dict = typeof en;
