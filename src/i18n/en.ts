/**
 * English copy — the source every other language mirrors (src/i18n/ar.ts,
 * src/i18n/fr.ts are typed against this shape, so a missing key fails the build).
 * Items marked "sample" are placeholders: replace testimonials and case studies before launch.
 * `{name}` placeholders are filled with fmt() from ./config.
 */
import type {IconName} from '@/components/Icon';
import {INDUSTRIES, SERVICES} from './options';

export const en = {
  meta: {
    title: 'EC4YOU — We Build Apps That Move Businesses Forward',
    description: 'Chennai-based app development company. Custom mobile apps, AI-powered solutions and digital product engineering for businesses in India, the UAE, Canada and worldwide.',
    ogTitle: 'EC4YOU — Custom Mobile App Development',
    ogDescription: 'From bold startup ideas to enterprise-ready digital products.',
    thankYouTitle: 'Thank you — EC4YOU',
  },

  common: {
    skip: 'Skip to contact form',
    home: 'EC4YOU home',
    homeShort: 'Home',
    mainNav: 'Main',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menu: 'Menu',
    language: 'Language',
    letsTalk: 'Let’s Talk',
    startProject: 'Start Your App Project',
    whatsapp: 'WhatsApp',
    whatsappAria: 'Chat on WhatsApp (opens WhatsApp)',
    whatsappText: 'Hi EC4YOU, I’d like to discuss an app project.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    cookies: 'Cookie Settings',
    legal: 'Legal',
    rights: 'All rights reserved.',
  },

  nav: [
    {label: 'Services', href: '#build'},
    {label: 'Products', href: '#products'},
    {label: 'Process', href: '#process'},
    {label: 'Our Work', href: '#work'},
    {label: 'FAQ', href: '#faq'},
  ],

  hero: {
    titleA: 'We Build Apps That',
    titleAccent: 'Move Businesses',
    titleB: 'Forward.',
    body: 'We design and develop mobile apps that help businesses launch, scale, and lead.',
    primary: 'Start Your App Project',
    secondary: 'Explore Our Work',
    chips: ['iOS', 'Android', 'Flutter'],
    /** [value, label]. From ec4you.in. */
    stats: [['100+', 'satisfied clients'], ['500+', 'projects delivered'], ['Chennai', 'India · worldwide']] as [string, string][],
    hint: 'Scroll to launch',
  },

  trust: {
    eyebrow: 'Trusted by',
    heading: '30+ businesses trust EC4YOU to build and grow their brand.',
    aria: 'Our clients',
  },

  products: {
    eyebrow: 'Featured products',
    heading: ['Intelligent products.', 'Built for real business.'],
    cta: 'Explore Product',
    demo: 'Book a demo',
    /** Two products, in the order used in Products.tsx (AMC, then AI Connection). */
    items: [
      {label: 'Product A', name: 'AMC Management Platform', pitch: 'Manage service contracts, maintenance schedules, service requests, and customer relationships from one connected platform.', features: ['Contract & renewal tracking', 'Service ticket management', 'Technician assignment']},
      {label: 'Product B', name: 'AI Connection', pitch: 'Connect your business systems, automate repetitive workflows, and unlock intelligent AI-powered experiences.', features: ['AI conversation interface', 'Connected integrations', 'Workflow automation']},
    ],
  },

  plan: {
    eyebrow: 'Development process',
    heading: ['From first conversation', 'to App Store launch.'],
    hint: 'Hover or tap a phase to see what it delivers.',
    phase: 'Phase {n}',
    of: 'Phase {n} of {total}',
    doneLabel: 'Finished in this phase',
    chartLabel: '{n} overlapping phases: {names}. Select a phase to see what it delivers.',
    legend: ['Active work', 'Reviews & checkpoints', 'Selected phase'],
    rangesLabel: 'Typical timelines',
    /** [duration, what]. Confirm these match your team's real delivery times. */
    ranges: [['6–10 weeks', 'MVP / first version'], ['3–5 months', 'Full-featured app'], ['5+ months', 'Enterprise platform']] as [string, string][],
    /** Ten phases, in the order of the bars in Process.tsx. `short`: a shorter chart label for phones, where the full one won't fit. */
    phases: [
      {name: 'R&D', title: 'R&D (research & discovery)', body: 'Understand business requirements, competitors, target users, features, feasibility and technology selection.', done: ['Business requirements', 'Competitor & user research', 'Prioritised feature list', 'Feasibility & tech selection']},
      {name: 'Requirement & Planning', short: 'Planning', title: 'Requirements & planning', body: 'Turn the research into a signed-off scope: detailed requirements, user stories, milestones, timeline and budget.', done: ['Requirements document', 'User stories & scope', 'Milestones & timeline', 'Budget & sign-off']},
      {name: 'UI / UX', title: 'UI/UX design', body: 'User flows, wireframes, Figma designs, design system and prototypes.', done: ['User flows', 'Wireframes', 'Figma designs & design system', 'Clickable prototype']},
      {name: 'Architecture', title: 'System architecture & technical planning', body: 'Database design, API planning, frontend/backend architecture, authentication, security and infrastructure.', done: ['Database design', 'API plan', 'Frontend & backend architecture', 'Auth, security & infrastructure']},
      {name: 'Development', title: 'Development & implementation', body: 'Frontend, backend, API integration, database integration and feature development.', done: ['Frontend', 'Backend', 'API & database integration', 'Feature development']},
      {name: 'Testing & QA', title: 'Testing & quality assurance (QA)', body: 'Unit testing, integration testing, functional testing, UI testing, performance testing and security testing.', done: ['Unit & integration tests', 'Functional & UI testing', 'Performance testing', 'Security testing']},
      {name: 'Staging / UAT', title: 'Staging / UAT', body: 'Deploy to a staging environment and run user acceptance testing on real scenarios.', done: ['Staging environment', 'User acceptance testing', 'Issues fixed before release']},
      {name: 'Client Approval', short: 'Approval', title: 'Client approval', body: 'Walk you through the finished build, address the final feedback and get your written approval to go live.', done: ['Final walkthrough', 'Feedback addressed', 'Go-live approval']},
      {name: 'Deployment', title: 'Production deployment', body: 'Release the application to production, Play Store / App Store, configure production APIs and monitor deployment.', done: ['Production release', 'Play Store & App Store launch', 'Production APIs configured', 'Deployment monitored']},
      {name: 'Monitoring & Handover', short: 'Handover', title: 'Monitoring, maintenance & handover', body: 'Bug fixes, crash and performance monitoring and updates; then source code, credentials, documentation and knowledge transfer.', done: ['Bug fixes & updates', 'Crash & performance monitoring', 'Source code & credentials', 'Documentation & knowledge transfer']},
    ],
  },

  tech: {
    eyebrow: 'Technology',
    heading: 'Powerful technology.',
    body: 'Built for what’s next — modern stacks chosen for performance, security and scale.',
    rows: ['Mobile and web', 'Backend and data', 'Cloud', 'AI and integrations'],
    /** [name, what it's for] for each tile; keys are the ids in Technology.tsx. */
    items: {
      flutter: ['Flutter', 'Cross-platform mobile'],
      reactNative: ['React Native', 'Cross-platform mobile'],
      ios: ['iOS', 'Native Swift apps'],
      android: ['Android', 'Native Kotlin apps'],
      react: ['React', 'Interactive web front-ends'],
      next: ['Next.js', 'Fast, SEO-ready web'],
      ts: ['TypeScript', 'Typed, safer code'],
      node: ['Node.js', 'Scalable APIs'],
      django: ['Django', 'Robust Python backends'],
      rest: ['REST APIs', 'Clean integrations'],
      pg: ['PostgreSQL', 'Relational data'],
      mongo: ['MongoDB', 'Flexible documents'],
      firebase: ['Firebase', 'Realtime and auth'],
      mysql: ['MySQL', 'Proven SQL'],
      aws: ['AWS', 'Cloud hosting'],
      azure: ['Azure', 'Enterprise cloud'],
      gcp: ['Google Cloud', 'Cloud and data'],
      docker: ['Docker', 'Portable deploys'],
      llm: ['LLM integrations', 'AI features'],
      auto: ['Automation', 'Workflow automation'],
      pay: ['Payments', 'Payment gateways'],
    } as Record<'flutter' | 'reactNative' | 'ios' | 'android' | 'react' | 'next' | 'ts' | 'node' | 'django' | 'rest' | 'pg' | 'mongo' | 'firebase' | 'mysql' | 'aws' | 'azure' | 'gcp' | 'docker' | 'llm' | 'auto' | 'pay', [string, string]>,
  },

  why: {
    eyebrow: 'Why EC4YOU',
    title: ['More than', 'developers.'],
    sub: 'Your digital product partner — from the first idea to the hundredth release.',
    cta: 'Talk to us',
    /** The track-record card: big figure, then what it means. */
    proofTitle: 'Our track record',
    proof: [['100+', 'brands trust us to build and grow their business'], ['5.0', 'average rating on Google and Trustpilot'], ['8+', 'years of hands-on experience across our team']] as [string, string][],
    awardsLabel: 'Awards and achievements',
    /** Award name, then who gave it (brand names stay as they are). */
    awards: [['Top Rated Agency', 'Sortlist'], ['Top Digital Marketing Company', 'GoodFirms'], ['Top Digital Marketing Agency 2023', 'DesignRush'], ['Verified Agency', 'Sortlist']] as [string, string][],
    pillars: [
      {tag: 'Product', title: 'Product-first thinking', points: ['Business goals before features', 'A clear, prioritised roadmap']},
      {tag: 'Design', title: 'User-centred UI/UX', points: ['Journeys, prototypes and testing', 'Accessible by design']},
      {tag: 'Engineering', title: 'Scalable architecture', points: ['Cloud-ready, secure backends', 'Built to grow with you']},
      {tag: 'Communication', title: 'Transparent communication', points: ['Regular demos and shared boards', 'Decisions you can see']},
      {tag: 'Quality', title: 'Quality-focused engineering', points: ['Reviews and tests every sprint', 'Security checked before release']},
      {tag: 'Support', title: 'Long-term support', points: ['Monitoring and updates after launch', 'New features as you grow']},
    ],
  },

  reviews: {
    eyebrow: 'Testimonials',
    heading: 'Built on trust. Designed for impact.',
    note: 'Verified Google reviews from EC4YOU clients.',
    /** Labels for the three facts in the open card. */
    labels: ['Service', 'Rating', 'Source'],
    source: 'Google review',
    inspired: 'Inspired by this story?',
    cta: 'Start your project',
    prev: 'Previous testimonial',
    next: 'Next testimonial',
    pause: 'Pause',
    play: 'Play',
    mute: 'Mute',
    unmute: 'Unmute',
    show: 'Show testimonial {n}',
    /** The service each review is about, in the order of `testimonials` in src/brand.ts. */
    services: ['Website', 'Digital marketing', 'Hotel booking system'],
  },

  problems: {
    eyebrow: 'The problem',
    /** Huge heading that stays pinned on the left; one line per entry. */
    big: ['Why', 'apps', 'stall?'],
    heading: 'Most app projects stall for the same four reasons.',
    intro: 'Our process is built to fix exactly these — so your app ships solving the right problem, and keeps growing after launch.',
    link: 'See how we work',
    /** The bottlenecks scene: centre heading while the problems show, then while what we build replaces them. */
    center: ['Eliminate the bottlenecks', 'that hold you back.'],
    buildEyebrow: 'What we build',
    buildCenter: ['We build apps that', 'clear the way.'],
    listLabel: 'Common bottlenecks',
    buildListLabel: 'What we build to remove them',
    /** The tags in What we build: the services we offer. */
    buildTags: ['Custom Mobile Apps', 'UI/UX & Product Design', 'AI-Powered Apps & Agents', 'CRM & Enterprise Systems', 'E-commerce & Industry Apps'],
    items: [
      {title: 'Ideas get lost between business and tech teams.', body: 'Requirements change hands so often that the app ships solving the wrong problem.'},
      {title: 'Users try the app once, then delete it.', body: 'Confusing flows and slow screens undo months of work in a few seconds.'},
      {title: 'Your app, CRM and operations don’t talk to each other.', body: 'Teams re-type the same data across separate systems.'},
      {title: 'Launch day becomes the finish line — no plan after release.', body: 'No budget or team for updates, support or growth once the app is live.'},
    ],
  },

  services: {
    eyebrow: 'Industry solutions',
    heading: 'Apps for every industry',
    intro: 'Purpose-built digital products that simplify operations, connect customers, and unlock new business opportunities.',
    items: [
      {icon: 'truck', title: 'CRM for Logistics, Real Estate & more', body: 'Track leads, deals, shipments and site visits in one connected CRM, with AI follow-ups.'},
      {icon: 'graduation', title: 'Education & EdTech', body: 'Learning apps, live classes, student portals and fee management for schools and institutes.'},
      {icon: 'stethoscope', title: 'Hospital & Healthcare', body: 'Appointment booking, patient records, telemedicine and pharmacy apps.'},
      {icon: 'bag', title: 'E-commerce & Retail', body: 'Shopping apps with fast checkout, offers, loyalty and delivery tracking.'},
      {icon: 'factory', title: 'Manufacturing & Field Service', body: 'AMC management, service tickets, technician apps and plant dashboards.'},
    ] as {icon: IconName; title: string; body: string}[],
  },

  work: {
    eyebrow: 'Our work',
    heading: 'Apps we’ve shipped',
    link: 'Discuss your project',
    note: 'Sample projects — replace with real case studies and measured results before launch.',
    /** Labels for the three facts under each project title. */
    labels: ['Platform', 'Industry', 'Highlight'],
    items: [
      {client: 'CLINIC GROUP', tag: '2025', title: 'Patient booking app for a clinic group', facts: ['iOS + Android', 'Healthcare', 'Self-serve booking']},
      {client: 'REAL ESTATE AGENCY', tag: '2025', title: 'Broker CRM for a real estate agency', facts: ['Cross-platform', 'Real estate', 'AI lead scoring']},
    ],
  },

  faq: {
    eyebrow: 'FAQ',
    heading: 'Questions before we build?',
    askTitle: 'Still have a question?',
    askBody: 'Talk to our team directly — we’ll help you find the right approach.',
    items: [
      ['How much does it cost to develop a mobile app?', 'Cost depends on scope, platforms, integrations and design complexity. After a short discovery call, we share a transparent estimate broken into milestones, with no obligation.'],
      ['How long does custom app development take?', 'It depends on scope, platforms and integrations. After discovery, we share a milestone plan so you know exactly what to expect, and when.'],
      ['Do you build for both Android and iOS?', 'Yes — native apps for each platform, or one cross-platform app with Flutter or React Native when that suits your goals and budget better.'],
      ['Will I own the source code?', 'Ownership is set out in your contract. Our standard agreements hand over the source code and project assets on final payment.'],
      ['Do you provide maintenance and support?', 'Yes. Post-launch plans cover monitoring, OS updates, bug fixes and new features.'],
      ['Where is EC4YOU based?', 'Our team is in Chennai, India. We work with clients across India, the UAE, Canada and beyond, with calls scheduled in your time zone.'],
    ] as [string, string][],
  },

  contact: {
    kicker: 'START YOUR PROJECT',
    heading: 'Your next big app starts here.',
    body: 'Tell us what you’re building. We’ll help you explore the right approach for your next digital product.',
    location: 'Chennai, India · Serving the UAE, Canada & worldwide',
    formTitle: 'Tell us about your app',
    nameLabel: 'Full name *',
    namePlaceholder: 'Your full name',
    nameError: 'Enter your name',
    phoneLabel: 'Phone number *',
    codeLabel: 'Country code',
    phonePlaceholder: '98765 43210',
    phoneError: 'Enter a valid number',
    serviceLabel: 'What are you looking for?',
    servicePlaceholder: 'Select a service',
    industryLabel: 'Industry',
    industryPlaceholder: 'Select industry',
    budgetLabel: 'Budget',
    budgetPlaceholder: 'Select a budget',
    /** Budget labels; amounts come from BUDGETS in ./options, by the selected country code. */
    budget: {range: '{a} – {b}', unsure: 'Not sure yet'},
    descLabel: 'Project description',
    descPlaceholder: 'Tell us about your app idea, business challenge, or project requirements.',
    consent: 'I agree to be contacted about my enquiry and accept the {privacy}.',
    consentError: 'Please accept to continue',
    submit: 'Let’s Discuss Your App',
    sending: 'Sending…',
    done: 'Your mail app should be open with your enquiry drafted. If it isn’t, write to',
    failed: 'Sorry — we couldn’t send that. Please email {email} or {whatsapp}.',
    failedWa: 'message us on WhatsApp',
    /** Country-code options; the first is preselected. */
    codes: [['+91', 'India +91'], ['+971', 'UAE +971'], ['+1', 'Canada / USA +1'], ['+966', 'KSA +966'], ['+44', 'UK +44']] as [string, string][],
    /** Labels for the dropdowns; must match the order of SERVICES / INDUSTRIES in ./options. */
    services: SERVICES,
    industries: INDUSTRIES,
  },

  footer: {
    address: 'Chennai, Tamil Nadu, India',
    tagline: 'App-first digital product development for ambitious businesses.',
    navTitle: 'Navigation',
    companyTitle: 'Company',
    legalTitle: 'Legal',
    followTitle: 'Follow us',
    contactTitle: 'Contact',
    contactUs: 'Contact Us',
  },

  sticky: {primary: 'Let’s Talk'},

  thankYou: {
    eyebrow: 'Enquiry received',
    heading: 'Thanks — we’ve got your project details.',
    body: 'Our team will review your brief and get back to you to arrange a discovery call.',
    whatsapp: 'Prefer WhatsApp? Message us',
    back: 'Back to the homepage',
  },

  consent: {
    title: 'Cookies & tracking',
    body: 'We use cookies to measure how our ads and site perform. You can accept or reject non-essential cookies.',
    accept: 'Accept',
    reject: 'Reject',
  },
};

export type Dict = typeof en;
