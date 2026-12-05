import type { Locale } from "./config";

/** Text with optional inline links. Link hrefs are site paths; the page adds the language prefix. */
export type Rich = (string | { href: string; text: string })[];
export type LegalBlock = { h: string } | { p: Rich } | { ul: Rich[] };
export type LegalDoc = { title: string; intro: string; updated: string; blocks: LegalBlock[] };

/*
 * TODO: legal text is a minimal starting point. Have it reviewed (and the Arabic checked by a native
 * speaker) before launch, including which language version prevails if they differ.
 */

const TERMS: Record<Locale, LegalDoc> = {
  en: {
    title: "Terms and Conditions",
    updated: "5 December 2026",
    intro:
      "These terms explain the rules for using the Qorloop website and the Qorloop service. By using either, you agree to them.",
    blocks: [
      { h: "1. The service" },
      {
        p: [
          "Qorloop brings orders from your delivery marketplaces into one portal, connects to your ERP, and lets you update stock and prices across marketplaces from one place, with reports on your sales. Features may change as we improve the product.",
        ],
      },
      { h: "2. Your account" },
      {
        ul: [
          ["Keep your login details private. You are responsible for activity under your account."],
          ["Give us accurate business details and keep them up to date."],
          ["Only people in your business that you authorise should use your account."],
        ],
      },
      { h: "3. Your data" },
      {
        p: [
          "Your orders, products, prices and reports remain yours. You allow us to process this data only to run the service for you. See our ",
          { href: "/security", text: "Security" },
          " page for how we protect it.",
        ],
      },
      { h: "4. Marketplace and ERP connections" },
      {
        p: [
          "You confirm you have the right to connect the marketplace and ERP accounts you link to Qorloop. Those platforms have their own terms, which still apply. We are not responsible for changes, outages or errors on their side.",
        ],
      },
      { h: "5. Acceptable use" },
      {
        p: [
          "Do not use Qorloop for anything unlawful, try to break or overload it, access data that is not yours, or copy or reverse engineer the service.",
        ],
      },
      { h: "6. Fees" },
      { p: ["Fees and billing terms are set out in your plan or agreement with us."] },
      { h: "7. Availability" },
      {
        p: [
          "We work to keep Qorloop available and reliable, but we cannot promise it will always be uninterrupted or error-free. We may need short breaks for maintenance.",
        ],
      },
      { h: "8. Liability" },
      {
        p: [
          "As far as the law allows, we are not liable for indirect losses such as lost profit or lost sales. Our total liability is limited to the fees you paid us in the 12 months before the claim.",
        ],
      },
      { h: "9. Ending the service" },
      {
        p: [
          "You can stop using Qorloop at any time. We may suspend or close an account that breaks these terms. When an account closes, you can ask us for a copy of your data.",
        ],
      },
      { h: "10. Changes to these terms" },
      { p: ["We may update these terms. We will post the new version here and change the date above."] },
      { h: "11. Governing law" },
      { p: ["These terms are governed by the laws of the State of Qatar, and the courts of Qatar handle any disputes."] },
      { h: "12. Contact" },
      { p: ["Questions about these terms? ", { href: "/contact", text: "Contact the Qorloop team" }, "."] },
    ],
  },
  ar: {
    title: "الشروط والأحكام",
    updated: "5 ديسمبر 2026",
    intro: "توضّح هذه الشروط قواعد استخدام موقع Qorloop وخدمة Qorloop. باستخدامك أيًّا منهما، فإنك توافق عليها.",
    blocks: [
      { h: "1. الخدمة" },
      {
        p: [
          "يجمع Qorloop الطلبات من منصات التوصيل الخاصة بك في بوابة واحدة، ويتصل بنظام ERP لديك، ويتيح لك تحديث المخزون والأسعار على المنصات من مكان واحد، مع تقارير عن مبيعاتك. قد تتغيّر الميزات مع تطويرنا للمنتج.",
        ],
      },
      { h: "2. حسابك" },
      {
        ul: [
          ["حافظ على سرية بيانات تسجيل الدخول. أنت مسؤول عن أي نشاط يتم من خلال حسابك."],
          ["قدّم لنا بيانات دقيقة عن نشاطك التجاري وحافظ على تحديثها."],
          ["يجب ألّا يستخدم حسابك إلا الأشخاص الذين تخوّلهم في نشاطك التجاري."],
        ],
      },
      { h: "3. بياناتك" },
      {
        p: [
          "تظل طلباتك ومنتجاتك وأسعارك وتقاريرك ملكًا لك. وأنت تسمح لنا بمعالجة هذه البيانات فقط لتشغيل الخدمة لك. اطّلع على صفحة ",
          { href: "/security", text: "الأمان" },
          " لمعرفة كيف نحميها.",
        ],
      },
      { h: "4. الربط مع المنصات وأنظمة ERP" },
      {
        p: [
          "تؤكد أن لديك الحق في ربط حسابات المنصات وأنظمة ERP التي تربطها بـ Qorloop. لهذه المنصات شروطها الخاصة التي تظل سارية، ولسنا مسؤولين عن أي تغييرات أو انقطاعات أو أخطاء من جانبها.",
        ],
      },
      { h: "5. الاستخدام المقبول" },
      {
        p: [
          "لا تستخدم Qorloop لأي غرض غير قانوني، ولا تحاول تعطيله أو إثقاله، أو الوصول إلى بيانات لا تخصك، أو نسخ الخدمة أو إجراء هندسة عكسية لها.",
        ],
      },
      { h: "6. الرسوم" },
      { p: ["تُحدَّد الرسوم وشروط الفوترة في خطتك أو اتفاقيتك معنا."] },
      { h: "7. التوفّر" },
      {
        p: [
          "نعمل على إبقاء Qorloop متاحًا وموثوقًا، لكن لا يمكننا أن نضمن عمله دائمًا دون انقطاع أو أخطاء. وقد نحتاج إلى فترات توقف قصيرة للصيانة.",
        ],
      },
      { h: "8. المسؤولية" },
      {
        p: [
          "إلى الحد الذي يسمح به القانون، لسنا مسؤولين عن الخسائر غير المباشرة مثل فوات الأرباح أو المبيعات. وتقتصر مسؤوليتنا الإجمالية على الرسوم التي دفعتها لنا خلال الأشهر الاثني عشر السابقة للمطالبة.",
        ],
      },
      { h: "9. إنهاء الخدمة" },
      {
        p: [
          "يمكنك التوقف عن استخدام Qorloop في أي وقت. ويجوز لنا تعليق أو إغلاق أي حساب يخالف هذه الشروط. وعند إغلاق الحساب، يمكنك أن تطلب منا نسخة من بياناتك.",
        ],
      },
      { h: "10. التغييرات على هذه الشروط" },
      { p: ["قد نحدّث هذه الشروط، وسننشر النسخة الجديدة هنا ونغيّر التاريخ أعلاه."] },
      { h: "11. القانون الواجب التطبيق" },
      { p: ["تخضع هذه الشروط لقوانين دولة قطر، وتختص محاكم قطر بالنظر في أي نزاعات."] },
      { h: "12. التواصل" },
      { p: ["هل لديك أسئلة حول هذه الشروط؟ ", { href: "/contact", text: "تواصل مع فريق Qorloop" }, "."] },
    ],
  },
};

const SECURITY: Record<Locale, LegalDoc> = {
  en: {
    title: "Security",
    updated: "5 December 2026",
    intro: "Qorloop handles your orders, stock, prices and sales data. Here is how we look after it.",
    blocks: [
      { h: "Secure connections" },
      { p: ["Data between your browser and Qorloop is sent over encrypted HTTPS connections."] },
      { h: "Access to your data" },
      {
        ul: [
          ["Each team member signs in with their own login, so you control who has access."],
          ["Your business data is kept separate from other customers’ data."],
          ["Only Qorloop staff who need it to support you can access your account."],
        ],
      },
      { h: "Marketplace and ERP connections" },
      {
        p: [
          "Qorloop connects to your marketplaces and ERP only with access you authorise. You can disconnect a platform at any time.",
        ],
      },
      { h: "How we use your data" },
      {
        p: [
          "We use your data only to run Qorloop for you. We do not sell it. For more detail, see our ",
          { href: "/terms", text: "Terms and Conditions" },
          ".",
        ],
      },
      { h: "Reporting a security issue" },
      {
        p: [
          "If you think you have found a security problem, please ",
          { href: "/contact", text: "contact the Qorloop team" },
          " and we will look into it promptly.",
        ],
      },
    ],
  },
  ar: {
    title: "الأمان",
    updated: "5 ديسمبر 2026",
    intro: "يتعامل Qorloop مع بيانات طلباتك ومخزونك وأسعارك ومبيعاتك. إليك كيف نحافظ عليها.",
    blocks: [
      { h: "اتصالات آمنة" },
      { p: ["تُرسَل البيانات بين متصفحك وQorloop عبر اتصالات HTTPS مشفّرة."] },
      { h: "الوصول إلى بياناتك" },
      {
        ul: [
          ["يسجّل كل عضو في فريقك الدخول ببياناته الخاصة، لتتحكم أنت في من يمكنه الوصول."],
          ["تُحفَظ بيانات نشاطك التجاري منفصلةً عن بيانات العملاء الآخرين."],
          ["لا يصل إلى حسابك إلا موظفو Qorloop الذين يحتاجون إلى ذلك لدعمك."],
        ],
      },
      { h: "الربط مع المنصات وأنظمة ERP" },
      { p: ["يتصل Qorloop بمنصاتك ونظام ERP لديك فقط بالصلاحيات التي تمنحها، ويمكنك فصل أي منصة في أي وقت."] },
      { h: "كيف نستخدم بياناتك" },
      {
        p: [
          "نستخدم بياناتك فقط لتشغيل Qorloop لك، ولا نبيعها. لمزيد من التفاصيل، اطّلع على ",
          { href: "/terms", text: "الشروط والأحكام" },
          ".",
        ],
      },
      { h: "الإبلاغ عن مشكلة أمنية" },
      {
        p: [
          "إذا كنت تعتقد أنك اكتشفت مشكلة أمنية، يرجى ",
          { href: "/contact", text: "التواصل مع فريق Qorloop" },
          " وسنتحقق منها على الفور.",
        ],
      },
    ],
  },
};

export const LEGAL = { terms: TERMS, security: SECURITY };
