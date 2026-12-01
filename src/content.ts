/**
 * Single source of truth for all site copy.
 * Copy came verbatim from the original distrofusion.com; sections marked OWNER REVIEW follow the owners' review sheet.
 * This file is design-agnostic: changing presentation must never require editing it.
 */

export const CONTACT = {
  email: 'hello@distrofusion.com',
  phone: '+1 (667) 217-5035',
  phoneHref: 'tel:+16672175035',
}

export const CTA = {
  title: 'Ready to Simplify Your Distribution Business?',
  text: 'See how DistroFusion can help your team reduce manual work, improve inventory control, and manage every order with confidence.',
  demo: 'Book a Free Demo',
  trial: 'Start Free Trial',
}

export type IconName =
  | 'inventory' | 'batch' | 'sales' | 'purchasing' | 'warehouse' | 'delivery' | 'finance' | 'reporting'
  | 'integrations' | 'security'

export const NAV = {
  product: {
    label: 'Product',
    to: '/product',
    children: [
      { label: 'Product Overview', to: '/product' },
      { label: 'Wholesale and Shopify', to: '/#shopify' },
    ],
  },
  solutions: {
    label: 'Solutions',
    to: '/solutions',
    children: [
      { label: 'Food Distributors', to: '/solutions/food-distributors' },
      { label: 'All Solutions', to: '/solutions' },
    ],
  },
  features: { label: 'Features', to: '/features' },
  pricing: { label: 'Pricing', to: '/pricing' },
  // Blog, Help Center and Product Updates stay hidden until they are published
  faq: { label: 'FAQ', to: '/pricing#faq' },
  about: { label: 'About', to: '/about' },
  contact: { label: 'Contact', to: '/contact' },
  cta: { label: 'Book a Demo', to: '/book-demo' },
  // OWNER REVIEW: confirm the production login URL before launch
  login: { label: 'Log in', href: 'https://app.distrofusion.com' },
}

export const FOOTER = {
  blurb:
    'The intelligent operating platform built for wholesalers, food distributors, importers, and growing multi-location businesses.',
  // Generic twitter/linkedin/youtube homepages removed; add the real profiles here when they exist
  social: [] as { label: 'Twitter' | 'LinkedIn' | 'YouTube'; href: string }[],
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'Features', to: '/features' },
        { label: 'Wholesale and Shopify', to: '/#shopify' },
        { label: 'Inventory', to: '/features#inventory' },
        { label: 'Wholesale Sales', to: '/features#sales' },
        { label: 'Warehouse', to: '/features#warehouse' },
        { label: 'Delivery', to: '/features#delivery' },
        { label: 'Pricing', to: '/pricing' },
      ],
    },
    {
      title: 'Solutions',
      links: [
        { label: 'Food Distributors', to: '/solutions/food-distributors' },
        { label: 'Importers', to: '/solutions' },
        { label: 'Small Distributors', to: '/solutions' },
        { label: 'Multi-Warehouse', to: '/solutions' },
        { label: 'Shopify Businesses', to: '/solutions' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', to: '/about' },
        { label: 'Contact', to: '/contact' },
        { label: 'FAQ', to: '/pricing#faq' },
        { label: 'Log in', href: 'https://app.distrofusion.com' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy', to: '/privacy' },
        { label: 'Terms', to: '/terms' },
        { label: 'Security', to: '/about#security' },
      ],
    },
  ] as { title: string; links: { label: string; to?: string; href?: string }[] }[],
  copyright: '© 2026 DistroFusion. All rights reserved.',
  tagline: 'Built for wholesalers, distributors, and importers worldwide.',
}

/* ───────────────────────── HOME ───────────────────────── */

export const HOME = {
  eyebrow: 'Built for Small & Growing Distributors.',
  h1Lead: 'Simplify Your Distribution. ',
  h1Accent: 'Grow Your Business.',
  lead: 'Manage inventory, purchasing, wholesale orders, Shopify sales, warehouse operations, deliveries and payments — all from one powerful platform.',
  dashboard: {
    url: 'app.distrofusion.com/dashboard',
    nav: ['Dashboard', 'Inventory', 'Orders', 'Deliveries', 'Finance'],
    stats: [
      { value: '1,284', label: 'Total Orders' },
      { value: '3,421', label: 'In Stock Items' },
      { value: '47', label: 'Pending Deliveries' },
    ],
  },
  problems: {
    title: 'Distribution Operations Become Difficult When Every Team Uses a Different System',
    items: [
      { title: 'Disconnected Inventory', text: "Wholesale, Shopify, and the warehouse each see different stock, so you sell what you don't have." },
      { title: 'Slow Order Processing', text: 'Manual entry and re-keying between systems create delays and costly errors.' },
      { title: 'Batch and Expiry Risk', text: 'Product is lost or recalled due to poor rotation and missing lot records.' },
      { title: 'Inefficient Delivery Planning', text: 'Delivery runs planned by hand waste time and lead to missed drops.' },
      { title: 'Unpaid Invoices', text: 'Without a clear view of who owes what, follow-ups slip and payments arrive late.' },
      { title: 'Limited Business Visibility', text: 'No clear view of real margins, delivery performance, or outstanding balances.' },
    ],
  },
  workflow: {
    title: 'One Platform. Every Distribution Workflow Connected.',
    text: 'From first purchase order to final payment — DistroFusion manages the entire cycle.',
    steps: ['Purchase', 'Receive Inventory', 'Manage Batches', 'Create Sales Order', 'Pick and Pack', 'Deliver', 'Invoice', 'Collect Payment'],
    // OWNER REVIEW: short explanation per stage. `shot` / `video` hold a path under /public/screens/ once approved
    // screenshots exist; the panel hides the media slot until then.
    details: [
      { text: 'Create purchase orders with multiple line items and follow each one from approval to receipt.' },
      { text: 'Receive stock against the purchase order and confirm what arrived.' },
      { text: 'Record batch and expiry dates for every product you receive.' },
      { text: 'Enter wholesale orders quickly, with each customer’s own pricing.' },
      { text: 'Digital pick lists guide your warehouse team through picking and packing.' },
      { text: 'Group orders into delivery runs and confirm each drop.' },
      { text: 'Generate invoices for fulfilled orders.' },
      { text: 'Record payments and see every outstanding balance.' },
    ] as { text: string; shot?: string; video?: string }[],
    hint: 'Select a stage to see what happens there.',
  },
  modules: {
    title: 'Everything Your Distribution Team Needs',
    text: "Eight connected modules that cover every workflow from the warehouse to the customer's door.",
    learnMore: 'Learn More',
    items: [
      { icon: 'inventory', title: 'Inventory Management', text: 'Real-time multi-warehouse tracking with accurate stock levels.', to: '/features#inventory', img: 'inventory' },
      { icon: 'batch', title: 'Batch and Expiry Tracking', text: 'FEFO picking and precise lot tracing for compliance.', to: '/features#batch', img: 'batch-expiry' },
      { icon: 'sales', title: 'Wholesale Sales', text: 'Custom pricing tiers, quick order entry, and customer portals.', to: '/features#sales', img: 'wholesale-sales' },
      { icon: 'purchasing', title: 'Purchasing and Suppliers', text: 'Smart reordering, supplier catalogs, and landed cost tracking.', to: '/features#purchasing', img: 'purchasing' },
      { icon: 'warehouse', title: 'Warehouse Operations', text: 'Digital receiving, picking, packing, and bin management.', to: '/features#warehouse', img: 'warehouse' },
      { icon: 'delivery', title: 'Delivery Management', text: 'Run planning, route optimization, and proof of delivery.', to: '/features#delivery', img: 'delivery' },
      { icon: 'finance', title: 'Accounts Receivable', text: 'Invoice tracking, aging reports, and collection workflows.', to: '/features#finance', img: 'finance' },
      { icon: 'reporting', title: 'Business Analytics', text: 'Sales, margin, and operational reporting across all channels.', to: '/features#reporting', img: 'reporting' },
    ] as { icon: IconName; title: string; text: string; to: string; img: string }[],
  },
  industries: {
    title: 'Built for Businesses Like Yours',
    text: 'DistroFusion serves a wide range of wholesale and distribution operations across industries.',
    items: [
      { title: 'Food and Grocery Distributors', text: 'Manage batches, expiry, and multi-store delivery seamlessly.' },
      { title: 'Indian and Ethnic Food Distributors', text: 'Handle specialty SKUs and wholesale accounts.' },
      { title: 'Importers and Wholesalers', text: 'Track landed costs, supplier orders, and B2B sales in one place.' },
      { title: 'Shopify Businesses', text: 'Connect your storefront inventory directly to your warehouse.' },
      { title: 'Consumer-Product Distributors', text: 'High-volume order processing with accurate batch records.' },
      { title: 'Restaurant Suppliers', text: 'Scheduled deliveries and custom pricing tiers.' },
      { title: 'Multi-Location Retailers', text: 'Stock visibility across every location, synchronized in real time.' },
      { title: 'Beverage Distributors', text: 'Route-based delivery and account management.' },
    ],
  },
  // OWNER REVIEW: new homepage sections requested in the review sheet
  shopify: {
    title: 'Wholesale and Shopify. One Connected Inventory.',
    text: 'Wholesale customers and Shopify stores draw from the same stock, so every order is counted once.',
    points: [
      'Centralized inventory',
      'Shopify order synchronization',
      'Wholesale order management',
      'Inventory reservations',
      'Online and offline order fulfillment',
      'Multiple Shopify stores, where supported',
    ],
    diagram: { left: 'Wholesale customers', right: 'Shopify stores', hub: 'DistroFusion', hubSub: 'One inventory' },
    // screenshots of Shopify order management go here once approved: { src, alt }
    shots: [] as { src: string; alt: string }[],
  },
  mobileOps: {
    title: 'Warehouse and Driver Operations',
    text: 'Mobile-friendly tools for the people on the warehouse floor and on the road.',
    groups: [
      { title: 'Warehouse Operations', points: ['Barcode scanning', 'Inventory lookup', 'Purchase order receiving', 'Batch and expiry tracking', 'Picking and packing'] },
      { title: 'Driver Operations', points: ['Assigned delivery runs', 'Customer delivery information', 'Navigation', 'Delivery confirmation', 'Proof of delivery'] },
    ],
    // phone screenshots go here once approved: { src, alt }. No native-app claim until the apps ship.
    shots: [] as { src: string; alt: string }[],
  },
  why: {
    title: 'Built by Distributors. For Distributors.',
    imageAlt: 'Distribution warehouse workflow — purchasing, receiving, picking, and delivering',
    items: [
      { title: 'Built From Real Distribution Experience', text: 'Every workflow in DistroFusion maps directly to how distribution businesses actually work — purchasing, receiving, picking, delivering, and collecting. No abstract modules. No unnecessary complexity.' },
      { title: 'Designed for Small and Growing Distributors', text: 'Begin with what you need today. Add warehouses, teams, and integrations as your business scales. Your plan grows with you — no re-implementation required.' },
      { title: 'Wholesale and Shopify in One Platform', text: 'Wholesale orders and Shopify orders draw from one inventory, so every unit is counted once.' },
      { title: 'Batch and Expiry Management', text: 'Track batches and expiry dates, and see what needs to move first.' },
      { title: 'Complete Purchase-to-Payment Workflow', text: 'Inventory, orders, customers, finances — all connected. When a sale is made, stock updates. When a delivery is confirmed, invoicing follows. No manual reconciliation between systems.' },
      { title: 'Warehouse and Delivery Operations', text: "Warehouse staff and drivers get mobile-friendly tools. Managers review dashboards from anywhere. DistroFusion is designed for people who aren't always at a desk." },
    ],
  },
  steps: {
    title: 'Get Up and Running in Days, Not Months',
    text: 'DistroFusion is designed for rapid deployment without expensive implementation consultants.',
    items: [
      { n: '01', title: 'Configure Your Business', text: 'Set up your warehouses, product catalog, customers, and team. Import your existing data from spreadsheets or your current system.' },
      { n: '02', title: 'Connect Your Operations', text: 'Link your Shopify store, configure delivery routes, and set pricing tiers. Every team gets access to the tools they need.' },
      { n: '03', title: 'Make Better Decisions', text: 'With real-time data across all operations, you can see exactly what\'s happening in your business and act on it immediately.' },
    ],
  },
  integrations: {
    title: 'Connects With Your Existing Tools',
    text: 'Shopify and email integrations are available now.',
    available: 'Available',
    soon: 'Coming Soon',
    upcomingTitle: 'Upcoming integrations',
    items: [
      { key: 'shopify', title: 'Shopify', text: 'Sync inventory and orders with your Shopify storefront.', available: true },
      { key: 'email', title: 'Email', text: 'Send invoices, order confirmations, and notifications.', available: true },
      { key: 'stripe', title: 'Stripe', text: 'Accept online payments and manage subscriptions.', available: false },
      { key: 'quickbooks', title: 'QuickBooks', text: 'Sync accounting data and financial reports.', available: false },
      { key: 'sms', title: 'SMS', text: 'Send delivery alerts and order updates via text.', available: false },
      { key: 'whatsapp', title: 'WhatsApp', text: 'Customer and driver communication through WhatsApp.', available: false },
      { key: 'barcode', title: 'Barcode Scanners', text: 'Hardware scanner integration for warehouse operations.', available: false },
      { key: 'api', title: 'API and Webhooks', text: 'Connect any system via our REST API and webhooks.', available: false },
    ],
  },
  pricing: {
    title: 'Simple Pricing for Growing Businesses',
    text: 'Start small and upgrade as your operations grow.',
    cta: 'Request Pricing',
    more: 'View full pricing details',
  },
}

/* ───────────────────────── PLANS (fallback; live data from /api/public/plans) ───────────────────────── */

export interface Plan {
  id: string
  name: string
  description: string
  limits: { products: number | null; users: number | null; b2bCustomers: number | null; warehouses: number | null; shopifyStores: number | null }
  features: string[]
  highlighted?: boolean
}

export const PLANS_FALLBACK: Plan[] = [
  {
    id: 'starter', name: 'Starter', description: 'Perfect for small distributors getting started',
    limits: { products: 500, users: 3, b2bCustomers: 50, warehouses: 1, shopifyStores: 1 },
    features: ['Inventory management', 'Batch & expiry tracking', 'Wholesale sales orders', 'Basic reporting', 'Email support'],
  },
  {
    id: 'growth', name: 'Growth', description: 'For growing distributors with multiple product lines',
    limits: { products: 2000, users: 10, b2bCustomers: 250, warehouses: 2, shopifyStores: 2 },
    features: ['Everything in Starter', 'Warehouse operations', 'Delivery management', 'Accounts receivable', 'Advanced reporting', 'Priority support'],
    highlighted: true,
  },
  {
    id: 'enterprise', name: 'Enterprise', description: 'For multi-warehouse operations and large teams',
    limits: { products: null, users: null, b2bCustomers: null, warehouses: null, shopifyStores: null },
    features: ['Everything in Growth', 'Custom limits on products & users', 'Multi-warehouse support', 'Custom integrations', 'API access & webhooks', 'Dedicated support', 'Custom onboarding'],
  },
]

/* ───────────────────────── PRICING PAGE ───────────────────────── */

export const PRICING = {
  title: 'Transparent Pricing for Distributors',
  text: 'Start small and upgrade as your operations grow. No long-term contracts required.',
  monthly: 'Monthly',
  annual: 'Annually (Save 20%)',
  contact: 'Contact us for pricing',
  cta: 'Request Pricing',
  comparisonTitle: 'Full Feature Comparison',
  featureCol: 'Feature',
  limitsHeading: 'Limits',
  featuresHeading: 'Features',
  limitRows: [
    { label: 'Products', key: 'products' },
    { label: 'Users', key: 'users' },
    { label: 'B2B Customers', key: 'b2bCustomers' },
    { label: 'Warehouses', key: 'warehouses' },
    { label: 'Shopify Stores', key: 'shopifyStores' },
  ] as { label: string; key: keyof Plan['limits'] }[],
  featureRows: [
    { label: 'Batch Tracking', starter: true, growth: true, enterprise: true },
    { label: 'Expiry Planner', starter: true, growth: true, enterprise: true },
    { label: 'Warehouse Operations', starter: false, growth: true, enterprise: true },
    { label: 'Delivery Management', starter: false, growth: true, enterprise: true },
    { label: 'Accounts Receivable', starter: false, growth: true, enterprise: true },
    { label: 'Advanced Reporting', starter: false, growth: true, enterprise: true },
    { label: 'API & Webhooks', starter: false, growth: false, enterprise: true },
    { label: 'Custom Integrations', starter: false, growth: false, enterprise: true },
    { label: 'Email Support', starter: true, growth: true, enterprise: true },
    { label: 'Priority Support', starter: false, growth: true, enterprise: true },
    { label: 'Dedicated Support', starter: false, growth: false, enterprise: true },
  ],
  unlimited: 'Custom',
  limitsNote: 'Limits',
  faqTitle: 'Frequently Asked Questions',
  faq: [
    { q: 'Is there a free trial?', a: 'Yes. You can start a free trial with full access to all features. No credit card required to get started.' },
    { q: 'Do I need to sign a long-term contract?', a: 'No. Our plans are month-to-month by default. You can cancel anytime. Annual plans are available at a 20% discount if you prefer to pay upfront.' },
    { q: 'Can you help migrate my existing data?', a: 'Yes. Our onboarding team can help import your existing products, customers, and inventory data from spreadsheets or your current system at no extra charge on Growth and Enterprise plans.' },
    { q: 'What kind of support is included?', a: 'All plans include email support. Growth plans include priority support with faster response times. Enterprise plans include a dedicated success manager and custom onboarding.' },
    { q: 'What happens if I exceed my product limit?', a: "We'll notify you when you're approaching your limit. Your system will continue to work normally, and we'll help you upgrade to the appropriate tier." },
    { q: 'Can I change plans as my business grows?', a: 'Yes. You can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle.' },
  ],
}

/* ───────────────────────── PRODUCT PAGE ───────────────────────── */

export const PRODUCT = {
  titleLead: 'A Complete Operating Platform ',
  titleTail: 'for Modern Distributors',
  text: 'Nine connected modules that cover every workflow from supplier to customer — built for how distribution businesses actually run.',
  imageAlt: 'Illustration of warehouse receiving, stocked shelves, and goods ready for delivery',
  modules: [
    {
      id: 'inventory', icon: 'inventory', label: 'Inventory', title: 'Always know what you have — and where.',
      problem: 'Phantom stock and manual stock counts cause fulfillment failures and lost revenue.',
      points: ['Real-time stock levels across all warehouses', 'Multi-location inventory with bin and shelf tracking', 'Cost of goods tracking (FIFO / weighted average)', 'Low-stock alerts and automated reorder triggers', 'Inventory adjustment logs with reason codes'],
      outcome: 'Accurate stock data across every location — without the manual reconciliation.',
    },
    {
      id: 'purchasing', icon: 'purchasing', label: 'Purchasing', title: 'Buy the right products at the right time.',
      problem: 'Manual purchase orders sent over email lead to delays, pricing errors, and over- or under-stocking.',
      points: ['Purchase order creation with multi-line items', 'Supplier catalog and preferred vendor management', 'Landed cost tracking (freight, duties, handling)', 'Automatic reorder point monitoring', 'PO status tracking from approval to receipt'],
      outcome: 'Streamlined procurement with full visibility from order to warehouse shelf.',
    },
    {
      id: 'sales', icon: 'sales', label: 'Wholesale Sales', title: 'Process B2B orders faster than ever.',
      problem: 'Managing custom pricing tiers, credit limits, and wholesale order entry in spreadsheets is error-prone and slow.',
      points: ['Customer-specific price lists and volume tiers', 'Quick order entry with product search and availability', 'Sales order approval and credit limit checks', 'Backorder and partial fulfillment handling', 'Sales history and repeat order shortcuts'],
      outcome: 'Custom pricing, fast entry, and built-in credit controls for every B2B customer.',
    },
    {
      id: 'warehouse', icon: 'warehouse', label: 'Warehouse Operations', title: 'A digital warehouse team that never misses a pick.',
      problem: 'Paper-based pick lists and manual receiving create picking errors and slow turnaround times.',
      points: ['Digital pick lists assigned to warehouse staff', 'Barcode scan-to-confirm for receiving and picking', 'FEFO batch selection for expiry-sensitive products', 'Packing verification with weight and unit checks', 'Discrepancy flagging with resolution workflows'],
      outcome: 'Faster, more accurate warehouse operations with a full audit trail on every movement.',
    },
    {
      id: 'delivery', icon: 'delivery', label: 'Delivery Management', title: 'Every delivery confirmed and accounted for.',
      problem: 'Coordinating delivery runs, confirming drops, and handling returns is chaotic without a central system.',
      points: ['Delivery run creation with route grouping', 'Driver assignment and mobile delivery confirmation', 'Proof of delivery capture (signature or photo)', 'Return and refused-delivery handling', 'Delivery performance reporting by driver and route'],
      outcome: 'Full delivery visibility from dispatch to proof of delivery — in real time.',
    },
    {
      id: 'finance', icon: 'finance', label: 'Accounts Receivable', title: 'Get paid on time, every time.',
      problem: "Outstanding invoices pile up when there's no visibility into what's been paid, disputed, or overdue.",
      points: ['Automatic invoice generation on order fulfillment', 'Aging reports by customer and invoice', 'Payment recording with partial payment support', 'Statement generation for customer accounts', 'Overdue alerts and collection follow-up tracking'],
      outcome: 'A clear view of every outstanding balance so your team can follow up with confidence.',
    },
    {
      id: 'reporting', icon: 'reporting', label: 'Reporting', title: 'Understand your business at a glance.',
      problem: 'Without consolidated reporting, decisions are based on gut feel rather than reliable data.',
      points: ['Sales performance by product, customer, and period', 'Inventory aging and slow-mover analysis', 'Gross margin reporting by product and order', 'Delivery and warehouse performance metrics', 'Accounts receivable aging and collection summaries'],
      outcome: 'Real-time reporting across all operations — no more spreadsheet consolidation at month end.',
    },
    {
      id: 'integrations', icon: 'integrations', label: 'Integrations', title: 'Connect the tools your business already uses.',
      problem: 'Disconnected systems force manual data re-entry, creating delays and errors across every team.',
      points: ['Shopify storefront inventory synchronization', 'Email notifications for orders, invoices, and deliveries', 'Barcode scanner support for warehouse operations', 'REST API for custom integration needs', 'Webhook events for order and inventory changes'],
      outcome: 'Available now: Shopify and email. More integrations launching throughout the year.',
    },
    {
      id: 'security', icon: 'security', label: 'Security', title: 'Your business data, protected.',
      problem: 'Growing distribution businesses need enterprise-grade security without the enterprise IT team.',
      points: ['Role-based access control for every team member', 'Full audit log of all changes to inventory and orders', 'Data encryption at rest and in transit', 'Automatic daily backups with point-in-time recovery', 'SOC-2-aligned data handling practices'],
      outcome: 'Your operational data is secure, auditable, and recoverable — no IT team required.',
    },
  ] as { id: string; icon: IconName; label: string; title: string; problem: string; points: string[]; outcome: string }[],
}

/* ───────────────────────── SOLUTIONS ───────────────────────── */

export const SOLUTIONS = {
  title: 'Solutions for Every Operations Team',
  text: 'Built to support the unique workflows of different distribution businesses.',
  imageAlt: 'Illustration of inventory visibility across multiple warehouse locations',
  learnMore: 'Learn More',
  items: [
    { title: 'Small Distributors', text: 'Move off spreadsheets to a centralized platform.', to: '/solutions' },
    { title: 'Food and Grocery Distributors', text: 'Batch tracking, expiry management, and FEFO picking.', to: '/solutions/food-distributors' },
    { title: 'Importers and Wholesalers', text: 'Container tracking and landed cost calculation.', to: '/solutions' },
    { title: 'Multi-Warehouse Businesses', text: 'Transfer inventory seamlessly between locations.', to: '/solutions' },
    { title: 'Shopify Distributors', text: 'Sync your B2B warehouse with your online B2C store.', to: '/solutions' },
    { title: 'B2B Sales Teams', text: 'Quick order entry and custom pricing for reps on the road.', to: '/solutions' },
    { title: 'Warehouse Teams', text: 'Digital pick lists and receiving workflows.', to: '/solutions' },
    { title: 'Delivery Operations', text: 'Route planning and electronic proof of delivery.', to: '/solutions' },
  ],
}

export const FOOD = {
  title: 'Inventory and Distribution Software Built for Food Wholesalers',
  text: 'Manage expiry dates, track lots, and ensure compliance without the overhead of enterprise ERPs.',
  imageAlt: 'Illustration of food products organized by batch and expiration date',
  itemText: 'Built-in capability designed specifically for the rigorous demands of food distribution operations.',
  items: [
    'Batch and lot tracking', 'Expiry management', 'FEFO picking', 'Supplier and import tracking', 'Wholesale pricing',
    'Store delivery', 'Product recall support', 'Inventory aging', 'Damaged and expired-stock tracking', 'Expiry planner',
  ],
}

/* ───────────────────────── FEATURES ───────────────────────── */

export const FEATURES = {
  title: 'Everything You Need to Run Distribution',
  text: 'Eight interconnected modules — built specifically for wholesale and distribution operations.',
  ctaTitle: 'Ready to See It in Action?',
  ctaText: "Book a live demo and we'll walk you through the modules relevant to your operations.",
  ctaDemo: 'Book a Demo',
  ctaPricing: 'View Pricing',
  modules: [
    {
      id: 'inventory', alias: [], icon: 'inventory', label: 'Inventory', title: 'Inventory Management',
      tagline: 'Real-time stock visibility across every warehouse, always accurate.',
      img: 'inventory', imgAlt: 'Multi-warehouse inventory dashboard',
      items: [
        { t: 'Multi-Warehouse Stock Tracking', d: 'See stock levels across all your warehouses in one unified view. Drill into any location for bin-level detail.' },
        { t: 'Automatic Stock Updates', d: 'Every purchase receipt, sales shipment, transfer, and adjustment immediately updates stock — no manual reconciliation.' },
        { t: 'Low-Stock Alerts and Reorder Points', d: 'Set minimum quantities per product per warehouse. Get notified before you run out, not after.' },
        { t: 'Product Variants and Units of Measure', d: 'Handle cases, pallets, kg, and individual units with automatic UOM conversions at every touchpoint.' },
      ],
    },
    {
      id: 'batch-and-expiry', alias: ['batch'], icon: 'batch', label: 'Batch and Expiry', title: 'Batch and Expiry Tracking',
      tagline: 'Full traceability from supplier to shelf — required for food, beverage, and pharma.',
      img: 'batch-expiry', imgAlt: 'Batch and expiry tracking illustration',
      items: [
        { t: 'Lot and Batch Recording', d: 'Capture batch numbers and lot codes at the point of receiving. Link them forward through every pick, pack, and delivery.' },
        { t: 'FEFO Picking Enforcement', d: 'DistroFusion automatically suggests First-Expired-First-Out picks, reducing spoilage and recall risk.' },
        { t: 'Expiry Date Alerts', d: 'Get early warnings for approaching expiry so you can prioritize those batches for sale or write-off.' },
        { t: 'Full Batch Trace Report', d: 'Instantly see every customer who received a specific batch — critical for recalls and compliance audits.' },
      ],
    },
    {
      id: 'purchasing', alias: [], icon: 'purchasing', label: 'Purchasing', title: 'Purchasing and Suppliers',
      tagline: 'Smart purchasing that keeps shelves stocked without over-buying.',
      img: 'purchasing', imgAlt: 'Purchasing and supplier management illustration',
      items: [
        { t: 'Supplier Catalogs and Price Lists', d: 'Maintain per-supplier product catalogs with cost prices, minimum order quantities, and lead times.' },
        { t: 'Purchase Order Creation', d: 'Create POs manually or from auto-generated reorder suggestions. Send directly to suppliers by email.' },
        { t: 'Digital Receiving and Variance Tracking', d: 'Receive goods against POs digitally. Track shortages, overages, and damaged goods per line item.' },
        { t: 'Landed Cost Allocation', d: 'Add freight, duty, and handling costs to POs. DistroFusion distributes them across received items for accurate COGS.' },
      ],
    },
    {
      id: 'sales', alias: [], icon: 'sales', label: 'Wholesale Sales', title: 'Wholesale Sales',
      tagline: 'Flexible pricing, fast order entry, and a seamless customer experience.',
      img: 'wholesale-sales', imgAlt: 'Wholesale sales and order management illustration',
      items: [
        { t: 'Customer-Specific Price Tiers', d: 'Assign price lists per customer or customer group. Reps always see the right price — no manual lookups.' },
        { t: 'Quick Order Entry', d: 'Enter large orders fast with product search, barcode scanning, and standing order templates.' },
        { t: 'Sales Order to Invoice Workflow', d: 'Orders flow through picking, dispatch, and delivery — automatically generating invoices on confirmation.' },
        { t: 'B2C Shopify Integration', d: 'Sync your Shopify storefront inventory in real time. B2C orders import automatically for warehouse fulfillment.' },
      ],
    },
    {
      id: 'warehouse', alias: [], icon: 'warehouse', label: 'Warehouse', title: 'Warehouse Operations',
      tagline: 'Digital warehouse workflows that replace paper and reduce errors.',
      img: 'warehouse', imgAlt: 'Warehouse picking and packing operations illustration',
      items: [
        { t: 'Bin and Location Management', d: 'Assign products to specific bins, aisles, and zones. Staff always know where to find and put away stock.' },
        { t: 'Guided Pick Lists', d: 'Generate optimized pick lists by zone or batch. Warehouse staff work through tasks on mobile with clear instructions.' },
        { t: 'Packing and Dispatch', d: 'Record packed cartons, box weights, and tracking numbers at the packing station before goods leave.' },
        { t: 'Stock Transfers Between Warehouses', d: 'Create transfer orders to move stock between locations. Both warehouses see the in-transit quantity in real time.' },
      ],
    },
    {
      id: 'delivery', alias: [], icon: 'delivery', label: 'Delivery', title: 'Delivery Management',
      tagline: 'Plan runs, optimize routes, and capture proof of delivery in the field.',
      img: 'delivery', imgAlt: 'Delivery route management illustration',
      items: [
        { t: 'Delivery Run Planning', d: 'Group orders into delivery runs by area, driver, or vehicle. Drag-and-drop stop ordering with mileage estimates.' },
        { t: 'Driver Mobile App', d: 'Drivers see their run on mobile — stop-by-stop directions, delivery notes, and customer contact details.' },
        { t: 'Proof of Delivery Capture', d: 'Drivers capture signatures, photos, and notes at delivery. Records link automatically to the sales order.' },
        { t: 'Failed Delivery and Returns Workflow', d: 'Log undelivered items with reasons. Trigger restocking or re-delivery without manual data re-entry.' },
      ],
    },
    {
      id: 'finance', alias: [], icon: 'finance', label: 'Finance', title: 'Accounts Receivable',
      tagline: "Invoice faster, collect sooner, and know exactly what you're owed.",
      img: 'finance', imgAlt: 'Accounts receivable and invoicing illustration',
      items: [
        { t: 'Automatic Invoice Generation', d: 'Invoices generate from confirmed deliveries — pre-populated with items, quantities, and customer pricing.' },
        { t: 'Aging Reports', d: 'See current, 30-day, 60-day, and 90+ day balances per customer. Prioritize collection with a single report.' },
        { t: 'Payment Recording', d: 'Record cash, cheque, bank transfer, and partial payments against invoices. Outstanding balances update instantly.' },
        { t: 'Credit Limits and Account Holds', d: 'Set credit limits per customer. DistroFusion warns your team before accepting new orders from overdue accounts.' },
      ],
    },
    {
      id: 'reporting', alias: [], icon: 'reporting', label: 'Reporting', title: 'Business Analytics',
      tagline: 'The numbers you need to run a tighter, more profitable distribution business.',
      img: 'reporting', imgAlt: 'Business analytics and reporting dashboard illustration',
      items: [
        { t: 'Sales Performance Reports', d: 'Track revenue, order volume, and average order value by customer, product, rep, or period.' },
        { t: 'Margin and Profitability Analysis', d: 'See gross margin by product and customer. Identify which SKUs and accounts drive real profitability.' },
        { t: 'Inventory Valuation', d: 'Snapshot inventory value at any point in time using FIFO or weighted-average cost methods.' },
        { t: 'Operational Dashboards', d: 'Monitor open orders, pending deliveries, warehouse tasks, and outstanding invoices from a single management view.' },
      ],
    },
  ] as {
    id: string; alias: string[]; icon: IconName; label: string; title: string; tagline: string; img: string; imgAlt: string
    items: { t: string; d: string }[]
  }[],
}

/* ───────────────────────── ABOUT ───────────────────────── */

export const ABOUT = {
  title: 'Built by people who understand distribution',
  imageAlt: 'Warehouse team member scanning and preparing products for distribution',
  intro: 'DistroFusion was created to solve real operational problems faced by small and mid-sized distributors using spreadsheets and disconnected systems.',
  sections: [
    { id: 'mission', title: 'Our Mission', text: "To democratize powerful operational software. We believe that independent distributors shouldn't need a massive IT budget to have accurate inventory, seamless order processing, and clear business visibility." },
    { id: 'philosophy', title: 'Product Philosophy', text: 'Software should adapt to operations, not the other way around. We build tools that make it easier for warehouse teams to pick accurately, sales teams to sell confidently, and owners to sleep soundly knowing their business is running smoothly.' },
    { id: 'security', title: 'Security & Reliability', text: 'Your data is the lifeblood of your business. We employ modern security practices, regular automated backups, and robust cloud infrastructure to ensure DistroFusion is always online when your warehouse doors open.' },
  ],
}

/* ───────────────────────── FORMS ───────────────────────── */

export const CONTACT_PAGE = {
  title: 'Contact Our Team',
  text: "We're here to answer any questions about DistroFusion.",
  fields: { name: 'Full Name', email: 'Email Address', phone: 'Phone Number', company: 'Company Name', inquiry: 'Inquiry Type', message: 'Message' },
  placeholders: { name: 'Jane Doe', email: 'jane@company.com', phone: '(555) 123-4567', company: 'Acme Distribution', inquiry: 'Select a topic', message: 'How can we help?' },
  inquiryOptions: [
    { value: 'sales', label: 'Sales' },
    { value: 'support', label: 'Product Support' },
    { value: 'partnership', label: 'Partnership' },
    { value: 'general', label: 'General' },
  ],
  submit: 'Send Message',
  sending: 'Sending...',
  successTitle: 'Message Sent Successfully!',
  successText: 'Thank you for reaching out. A member of our team will get back to you shortly.',
  another: 'Send another message',
  errorTitle: 'Error submitting form',
  errorText: 'Please try again later or email us directly.',
  errors: {
    name: 'Name is required',
    email: 'Invalid email address',
    phone: 'Phone is required',
    company: 'Company is required',
    inquiryType: 'Please select an inquiry type',
    message: 'Please provide more details in your message',
  },
}

export const DEMO_PAGE = {
  title: 'See DistroFusion in Action',
  text: 'Book a personalized tour with one of our distribution experts — usually within 48 hours.',
  expectTitle: 'What to expect',
  expectText: 'A 30-minute live walkthrough with a distribution expert — no pressure, no sales pitch. Just a look at how the platform works for your business.',
  bullets: [
    'Get a personalized walkthrough tailored to your business',
    'See how other distributors are saving hours every week',
    'Understand how DistroFusion fits your warehouse operations',
  ],
  directTitle: 'Contact us directly',
  formTitle: 'Request a Demo',
  optionalTitle: 'Tell us a bit more (optional — helps us prepare)',
  labels: {
    firstName: 'First Name', lastName: 'Last Name', email: 'Work Email', phone: 'Phone Number', companyName: 'Company Name',
    businessType: 'Business Type', employees: 'Team Size', currentSoftware: 'Current Software', preferredDate: 'Preferred Date',
    mainChallenge: "Main challenge you're trying to solve",
  },
  placeholders: {
    firstName: 'Jane', lastName: 'Smith', email: 'jane@company.com', phone: '+1 (555) 000-0000', companyName: 'Acme Distribution Co.',
    businessType: 'Select…', employees: 'Employees', currentSoftware: 'Excel, QuickBooks, etc.',
    mainChallenge: 'e.g. tracking inventory across multiple warehouses, managing wholesale invoices…',
  },
  businessTypes: ['Food Distributor', 'Importer', 'General Wholesale', 'Other'],
  teamSizes: ['1–5', '6–20', '21–50', '51+'],
  teamSizeValues: ['1-5', '6-20', '21-50', '51+'],
  submit: 'Request My Demo →',
  sending: 'Sending…',
  privacyNote: "No spam. We'll only contact you about your demo request.",
  successTitle: "You're on the list!",
  successText: 'Thanks for your interest in DistroFusion. A member of our team will contact you within 1–2 business days to schedule your demo.',
  back: '← Back to home',
  alreadyTitle: 'Already Submitted',
  alreadyText: 'You already sent a demo request this session. Our team will reach out shortly to confirm your time.',
  alreadyContact: 'Need to reach us directly?',
  alreadyLink: 'Contact us here.',
  errorTitle: 'Submission failed',
  errorFallback: 'Please try again.',
  errors: { required: 'Required', email: 'Invalid email' },
}

export const TRIAL_PAGE = {
  title: 'Start Free Trial',
  heading: 'Start your free trial',
  text: 'Set up your DistroFusion workspace in a few easy steps.',
  redirecting: 'Redirecting to registration...',
  steps: ['Email', 'Verify', 'Company details'],
}

/* ───────────────────────── LEGAL ───────────────────────── */

export const LEGAL = {
  updated: 'Last Updated: October 2023',
  disclaimer: 'Disclaimer: This is a template. Please consult legal counsel before publishing.',
  privacy: {
    title: 'Privacy Policy',
    sections: [
      { h: '1. Introduction', p: 'Welcome to DistroFusion. We respect your privacy and are committed to protecting your personal data.' },
      { h: '2. Information We Collect', p: 'We may collect and process data including contact information, business details, and usage metrics.' },
      { h: '3. How We Use Information', p: 'Your data is used to provide, maintain, and improve our services.' },
      { h: '4. Data Sharing', p: 'We do not sell your personal data to third parties.' },
      { h: '5. Data Retention', p: 'We retain personal information only for as long as necessary to fulfill the purposes we collected it for.' },
      { h: '6. Your Rights', p: 'You have the right to access, correct, or delete your personal data.' },
      { h: '7. Security', p: 'We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way.' },
      { h: '8. Contact', p: 'For privacy inquiries, please contact us via the contact form on our website.' },
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      { h: '1. Acceptance of Terms', p: 'By accessing or using DistroFusion, you agree to be bound by these Terms of Service.' },
      { h: '2. Description of Service', p: 'DistroFusion provides business-to-business distribution management software.' },
      { h: '3. User Accounts', p: 'You are responsible for maintaining the confidentiality of your account credentials.' },
      { h: '4. Acceptable Use', p: 'You agree not to misuse the platform or help anyone else do so.' },
      { h: '5. Payment Terms', p: 'Fees are billed in advance. There are no refunds for partial months of service.' },
      { h: '6. Termination', p: 'You may terminate your account at any time. We reserve the right to suspend or terminate your access for violations of these terms.' },
      { h: '7. Limitation of Liability', p: 'DistroFusion is provided "as is". We are not liable for any consequential damages arising from your use of the service.' },
      { h: '8. Governing Law', p: 'These terms shall be governed by the laws of the applicable jurisdiction without regard to its conflict of law provisions.' },
    ],
  },
}

export const NOT_FOUND = {
  title: '404 Page Not Found',
  text: "The page you're looking for doesn't exist or may have moved.",
  home: 'Back to home',
  suggestionsTitle: 'Try one of these pages',
}
