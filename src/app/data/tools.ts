export type ToolCategory = 'finance' | 'developer' | 'business';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolMeta {
  slug: string;
  title: string;
  shortTitle: string;
  category: ToolCategory;
  description: string;
  keywords: string;
  badge?: string;
  isClientOnly?: boolean;
  hasCurrencyToggle?: boolean;
  ctaType?: 'services' | 'contact' | 'learn';
  formulaNotes?: string[];
  faqs: ToolFaq[];
}

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, { label: string; description: string }> = {
  finance: {
    label: 'Finance & Wealth',
    description: 'SIP, EMI, tax, retirement, and compounding calculators tailored for Indian investors and professionals.',
  },
  developer: {
    label: 'Developer & Data',
    description: 'Privacy-first browser utilities for engineers working with JSON, JWT, regex, cron, encodings, and Kafka.',
  },
  business: {
    label: 'Founder & B2B',
    description: 'Planning estimators for MVP budgets, cloud infrastructure trade-offs, and startup runway.',
  },
};

export const TOOLS_REGISTRY: ToolMeta[] = [
  // --- Phase 1: Core Finance ---
  {
    slug: 'sip-calculator',
    title: 'SIP & Step-Up SIP Calculator',
    shortTitle: 'SIP Calculator',
    category: 'finance',
    description: 'Estimate mutual fund wealth with regular SIP, annual Step-Up SIP, and real inflation-adjusted returns.',
    keywords: 'SIP calculator, Step-up SIP calculator, mutual fund return calculator, inflation adjusted SIP, India SIP',
    badge: 'Popular',
    hasCurrencyToggle: true,
    formulaNotes: [
      'Regular SIP (end of month): FV = P × [((1 + i)^n − 1) / i] × (1 + i), where i = annual rate / 12 and n = months.',
      'Step-Up SIP increases your monthly contribution by the chosen percentage at the start of every new year.',
      'Inflation-adjusted value discounts the final corpus by (1 + inflation)^years to show purchasing power in today’s money.',
    ],
    faqs: [
      {
        question: 'What is a Step-Up SIP?',
        answer: 'A Step-Up (or Top-Up) SIP automatically increases your monthly investment by a fixed percentage each year—matching annual salary hikes to accelerate compounding.',
      },
      {
        question: 'Why does inflation adjustment matter?',
        answer: 'A corpus of ₹1 Crore in 20 years does not buy what ₹1 Crore buys today. Adjusting for 5–6% inflation shows your true future purchasing power.',
      },
    ],
  },
  {
    slug: 'lumpsum-vs-sip',
    title: 'Lumpsum vs. SIP Comparator',
    shortTitle: 'Lumpsum vs. SIP',
    category: 'finance',
    description: 'Compare investing a lump sum upfront against spreading the same total capital through a monthly SIP.',
    keywords: 'lumpsum vs SIP calculator, SIP or lumpsum comparator, mutual fund comparison India',
    hasCurrencyToggle: true,
    formulaNotes: [
      'Lumpsum compounds immediately: FV = Principal × (1 + r)^t.',
      'Equivalent SIP invests (Total Capital / Months) every month so total money invested matches at the end of the tenure.',
    ],
    faqs: [
      {
        question: 'Which gives higher returns: Lumpsum or SIP?',
        answer: 'In steadily rising markets, lumpsum usually outperforms because the entire amount compounds from day one. SIP reduces timing risk in volatile markets via rupee-cost averaging.',
      },
    ],
  },
  {
    slug: 'swp-calculator',
    title: 'SWP (Systematic Withdrawal Plan) Calculator',
    shortTitle: 'SWP Calculator',
    category: 'finance',
    description: 'Model monthly withdrawals from your investment corpus and see whether your savings sustain or deplete.',
    keywords: 'SWP calculator, systematic withdrawal plan India, retirement withdrawal calculator',
    hasCurrencyToggle: true,
    formulaNotes: [
      'Each month the remaining balance earns (annual return / 12) and then deducts the monthly withdrawal amount.',
      'An optional annual withdrawal increase models inflation-linked living expenses.',
    ],
    faqs: [
      {
        question: 'What is a safe withdrawal rate?',
        answer: 'Many retirement planners start around 3.5%–4% annually in real terms, though actual sustainability depends on returns, inflation, and tenure.',
      },
    ],
  },
  {
    slug: 'emi-calculator',
    title: 'Loan / EMI & Prepayment Calculator',
    shortTitle: 'EMI Calculator',
    category: 'finance',
    description: 'Calculate home, car, or personal loan EMIs and quantify interest and years saved via prepayments.',
    keywords: 'EMI calculator, home loan EMI calculator, loan prepayment savings calculator India',
    hasCurrencyToggle: true,
    formulaNotes: [
      'EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where r is monthly interest rate and n is tenure in months.',
      'Extra monthly prepayments go 100% toward reducing principal, compounding interest savings over time.',
    ],
    faqs: [
      {
        question: 'Does a small monthly prepayment really help?',
        answer: 'Yes. On a 20-year home loan at 8.5–9%, paying even one extra EMI per year or 10% extra monthly can cut several years off the loan tenure.',
      },
    ],
  },
  {
    slug: 'salary-calculator',
    title: 'CTC to In-Hand Salary & Tax Regime Calculator',
    shortTitle: 'Salary & Tax',
    category: 'finance',
    description: 'Compare India Old vs. New Tax Regime take-home pay with EPF, standard deduction, and professional tax.',
    keywords: 'CTC to in-hand salary calculator India, old vs new tax regime calculator, take home salary calculator',
    badge: 'India FY25–26',
    formulaNotes: [
      'New Regime includes ₹75,000 standard deduction and Section 87A rebate up to ₹12,00,000 taxable income.',
      'Old Regime includes ₹50,000 standard deduction plus user-entered 80C, 80D, and HRA exemptions.',
      'Both regimes apply 4% Health & Education Cess on base tax.',
    ],
    faqs: [
      {
        question: 'When is the Old Tax Regime better?',
        answer: 'The Old Regime typically wins only when your combined deductions (80C, 80D, HRA, home loan interest, NPS) are very substantial relative to your gross salary.',
      },
      {
        question: 'Is this an official tax filing tool?',
        answer: 'No. This is an educational estimate for planning. Verify final figures with your payroll team or a chartered accountant.',
      },
    ],
  },

  // --- Phase 2: Remaining Finance ---
  {
    slug: 'ppf-fd-rd-calculator',
    title: 'PPF, EPF, NPS & FD vs. RD Calculator',
    shortTitle: 'PPF / FD / RD',
    category: 'finance',
    description: 'Compare safe fixed-income instruments side by side including maturity corpus and post-tax FD/RD yield.',
    keywords: 'PPF calculator, FD vs RD calculator, NPS estimator, safe investment calculator India',
    hasCurrencyToggle: true,
    formulaNotes: [
      'PPF compounds annually (default 7.1%, EEE tax status).',
      'FD compounds quarterly; RD compounds monthly deposits quarterly.',
      'Post-tax FD/RD maturity applies your selected income tax slab to total interest earned.',
    ],
    faqs: [
      {
        question: 'Why does PPF often beat FD on post-tax returns?',
        answer: 'FD interest is taxed at your marginal slab rate, reducing a 7% FD to ~4.9% in the 30% slab, whereas PPF interest and maturity are tax-exempt.',
      },
    ],
  },
  {
    slug: 'fire-calculator',
    title: 'FIRE (Financial Independence) Calculator',
    shortTitle: 'FIRE Calculator',
    category: 'finance',
    description: 'Calculate your Lean, Regular, and Fat FIRE numbers and project the age you can become financially independent.',
    keywords: 'FIRE calculator India, financial independence retire early, lean FIRE fat FIRE calculator',
    hasCurrencyToggle: true,
    formulaNotes: [
      'Regular FIRE target = Annual expenses × (100 / Safe Withdrawal Rate). At 4% SWR this is 25× annual expenses.',
      'Lean FIRE = 0.75× Regular expenses; Fat FIRE = 1.5× Regular expenses.',
      'Real return = ((1 + nominal) / (1 + inflation)) − 1.',
    ],
    faqs: [
      {
        question: 'What is a practical SWR in India?',
        answer: 'Because inflation in India is historically higher than in the US, many planners use a conservative 3%–3.5% real withdrawal rate instead of 4%.',
      },
    ],
  },

  // --- Phase 3: Developer & Data Engineering ---
  {
    slug: 'json-formatter',
    title: 'JSON Formatter, Validator & Diff Tool',
    shortTitle: 'JSON Formatter',
    category: 'developer',
    description: 'Format, minify, validate JSON with error pointers, and compare two JSON payloads side by side.',
    keywords: 'JSON formatter, JSON validator, JSON diff online, client side JSON tool',
    isClientOnly: true,
    ctaType: 'learn',
    faqs: [
      {
        question: 'Is my JSON uploaded to a server?',
        answer: 'Never. All parsing, formatting, and diffing happen 100% locally inside your browser.',
      },
    ],
  },
  {
    slug: 'jwt-decoder',
    title: 'JWT Decoder & Expiry Inspector',
    shortTitle: 'JWT Decoder',
    category: 'developer',
    description: 'Decode JWT headers and payloads offline in your browser with human-readable timestamps and expiry status.',
    keywords: 'JWT decoder, JSON Web Token inspector, decode JWT client side',
    isClientOnly: true,
    ctaType: 'learn',
    faqs: [
      {
        question: 'Does this verify the JWT signature?',
        answer: 'No. Decoding only Base64URL-parses the header and payload for inspection. Never trust claims without server-side signature verification.',
      },
    ],
  },
  {
    slug: 'regex-tester',
    title: 'Regex Tester & Match Highlighter',
    shortTitle: 'Regex Tester',
    category: 'developer',
    description: 'Test JavaScript regular expressions with live match highlighting, flags, capture groups, and common presets.',
    keywords: 'regex tester, regular expression highlighter, regex capture groups online',
    isClientOnly: true,
    ctaType: 'learn',
    faqs: [
      {
        question: 'Which regex engine does this use?',
        answer: 'It runs natively on your browser’s ECMAScript (JavaScript) RegExp engine.',
      },
    ],
  },
  {
    slug: 'cron-builder',
    title: 'Cron Expression Builder & Humanizer',
    shortTitle: 'Cron Builder',
    category: 'developer',
    description: 'Build 5-field cron schedules visually, translate them to plain English, and preview the next 5 run times.',
    keywords: 'cron expression builder, cron generator, cron humanizer, next cron run times',
    isClientOnly: true,
    ctaType: 'learn',
    faqs: [
      {
        question: 'Which timezone are run times shown in?',
        answer: 'Preview timestamps are calculated in your local browser timezone.',
      },
    ],
  },
  {
    slug: 'encoding-uuid',
    title: 'Base64 / URL Encoder–Decoder & UUID Generator',
    shortTitle: 'Base64 / URL / UUID',
    category: 'developer',
    description: 'Encode and decode Base64 or URL strings and generate bulk UUID v4 identifiers locally.',
    keywords: 'base64 encoder decoder, URL encoder decoder, bulk UUID v4 generator',
    isClientOnly: true,
    ctaType: 'learn',
    faqs: [
      {
        question: 'Are generated UUIDs cryptographically random?',
        answer: 'Yes. We use the browser’s built-in crypto.randomUUID() when available.',
      },
    ],
  },
  {
    slug: 'kafka-estimator',
    title: 'Kafka Partition & Storage Estimator',
    shortTitle: 'Kafka Estimator',
    category: 'developer',
    description: 'Size Apache Kafka disk storage, network bandwidth, and recommended partition counts from throughput and retention.',
    keywords: 'Kafka storage calculator, Kafka partition estimator, Kafka sizing tool',
    isClientOnly: true,
    badge: 'Data Eng',
    ctaType: 'services',
    formulaNotes: [
      'Raw bytes/day = messages/sec × avg message bytes × 86,400.',
      'Total cluster storage = raw daily × retention days × compression ratio × replication factor × 1.25 safety headroom.',
      'Partition count takes the max of producer/consumer throughput targets rounded up to a clean multiple.',
    ],
    faqs: [
      {
        question: 'Why add 25% safety headroom?',
        answer: 'Kafka performs best when disks stay below ~75–80% utilization to accommodate segment rolling, index files, compaction, and sudden traffic spikes.',
      },
    ],
  },

  // --- Phase 4: Founder & B2B ---
  {
    slug: 'mvp-cost-estimator',
    title: 'Software / MVP Cost & Timeline Estimator',
    shortTitle: 'MVP Cost Estimator',
    category: 'business',
    description: 'Estimate realistic software MVP budgets and delivery timelines based on scope, platforms, integrations, and team model.',
    keywords: 'MVP cost estimator, software project budget calculator, app development cost India',
    ctaType: 'contact',
    hasCurrencyToggle: true,
    faqs: [
      {
        question: 'How accurate is this estimate?',
        answer: 'It provides a realistic planning range based on typical delivery scopes. Exact pricing depends on detailed product specs, compliance needs, and UI complexity.',
      },
    ],
  },
  {
    slug: 'cloud-cost-estimator',
    title: 'Cloud Build vs. Buy / Infra Estimator',
    shortTitle: 'Cloud Estimator',
    category: 'business',
    description: 'Compare monthly cloud spend between managed serverless/PaaS and self-hosted compute + storage + egress.',
    keywords: 'cloud cost estimator, build vs buy cloud calculator, serverless vs VM cost',
    ctaType: 'services',
    hasCurrencyToggle: true,
    faqs: [
      {
        question: 'When does self-hosting beat managed cloud?',
        answer: 'At steady, predictable high throughput, self-hosted clusters often save 30–60% on raw compute—provided you factor in DevOps engineering hours.',
      },
    ],
  },
  {
    slug: 'runway-calculator',
    title: 'Startup Runway & Burn Rate Calculator',
    shortTitle: 'Runway Calculator',
    category: 'business',
    description: 'Project cash runway, net burn, break-even month, and zero-cash date with monthly revenue growth modeling.',
    keywords: 'startup runway calculator, burn rate calculator, cash zero date estimator',
    ctaType: 'contact',
    hasCurrencyToggle: true,
    formulaNotes: [
      'Each month: Net Cash Flow = Revenue − Expenses; Cash Balance += Net Cash Flow; Revenue grows by monthly growth %.',
    ],
    faqs: [
      {
        question: 'How many months of runway should startups maintain?',
        answer: 'Most founders aim for 18–24 months post-raise and begin fundraising conversations when 9–12 months remain.',
      },
    ],
  },
];

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}

export function getRelatedTools(tool: ToolMeta, limit = 3): ToolMeta[] {
  return TOOLS_REGISTRY.filter((t) => t.slug !== tool.slug && t.category === tool.category).slice(0, limit);
}
