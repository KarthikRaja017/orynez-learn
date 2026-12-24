import { NAHIQ_IMAGE, ORYNEZ_LEARN_IMAGE, TRIVON_IMAGE, RIVAA_IMAGE, UNIFLOQ_IMAGE } from './product-images-data';
import {
  AlarmClockCheck,
  Award,
  BarChart3,
  BedDouble,
  BellRing,
  BookOpenCheck,
  Building2,
  CalendarCheck2,
  ClipboardList,
  CreditCard,
  GraduationCap,
  HeartHandshake,
  IndianRupee,
  LayoutDashboard,
  MessagesSquare,
  NotebookPen,
  PlayCircle,
  QrCode,
  ReceiptText,
  Repeat2,
  Scissors,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  Timer,
  Truck,
  UserRoundCheck,
  Users,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

/**
 * Single source of truth for the website Products listing + detail pages.
 * Real content only, no invented stats or testimonials. No pricing is
 * shown on the website; enquiries go through the contact page.
 */
export interface ProductFeature {
  icon: LucideIcon;
  title: string;
  desc: string;
}

export interface ProductInfo {
  slug: string;
  name: string;
  tag: string;
  status: string;
  /** Short headline used on the listing card. */
  headline: string;
  tagline: string;
  overview: string;
  audience: string;
  /** Accent pair for gradients / icon tiles (product's own brand colour first). */
  accent: string;
  accent2: string;
  image?: string;
  /** Three short proof points shown as chips in the detail hero. */
  highlights: string[];
  /** Listing-card bullets. */
  cardPoints: string[];
  featuresHeading: string;
  features: ProductFeature[];
  stepsHeading: string;
  steps: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
  /** Meaningful alt text for the product banner image. */
  imageAlt: string;
  /** Status-specific calls to action. Contact links preselect the
   *  product and carry the intent as the contact form subject. */
  ctas: { label: string; href: string }[];
}

/** Contact link that preselects the product and intent (subject
 *  prefills the message on the contact form). */
const contactHref = (product: string, intent: string) =>
  `/contact?type=Product Inquiry&product=${encodeURIComponent(product)}&subject=${encodeURIComponent(intent)}`;

export const PRODUCTS: ProductInfo[] = [
  {
    slug: 'nahiq',
    name: 'NahiQ',
    tag: 'Restaurant Ordering Platform',
    status: 'Launching soon',
    headline: 'Cravings On. Queues Gone.',
    tagline:
      'Pickup-first restaurant discovery and advance ordering for India - order ahead, walk in, pick up.',
    overview:
      'NahiQ is a pickup-first restaurant discovery and advance-ordering platform: customers order ahead and pick up, without delivery logistics and with less waiting at the counter. One backend powers the customer mobile app, the restaurant management app, the super-admin app and the marketing website. It is free for customers; restaurants subscribe, with no per-order commission at launch.',
    audience: 'For restaurants, cafés and food outlets that want orders without delivery overhead.',
    accent: '#7C3AED',
    accent2: '#F97316',
    image: NAHIQ_IMAGE,
    highlights: ['Free for customers', 'No per-order commission at launch', 'Pickup-first ordering'],
    cardPoints: [
      'Customer app, restaurant app & super-admin on one platform',
      'Advance ordering with UPI / online payments',
      'Weekly settlement ledger',
    ],
    featuresHeading: 'Everything a pickup-first restaurant needs',
    features: [
      {
        icon: Timer,
        title: 'Advance Ordering Ahead of Pickup',
        desc: 'Customers browse nearby restaurants, order in advance and pick up when ready - restaurants receive structured orders instead of phone chaos.',
      },
      {
        icon: UtensilsCrossed,
        title: 'Restaurant Management App',
        desc: 'Menu, orders, timings and subscription handled in a dedicated restaurant partner app, with super-admin oversight.',
      },
      {
        icon: CreditCard,
        title: 'UPI & Online Payments',
        desc: 'Customers pay online via UPI and cards at checkout, so pickup is a simple hand-over - no cash handling at the counter.',
      },
      {
        icon: Wallet,
        title: 'Weekly Settlements',
        desc: 'Online payments settle to restaurants weekly with a transparent ledger, so every order and deduction is visible.',
      },
      {
        icon: Store,
        title: 'Discovery Without Delivery Costs',
        desc: 'Get discovered by nearby customers without delivery fleets, riders or per-order commission eating into margins.',
      },
      {
        icon: LayoutDashboard,
        title: 'Super-Admin Oversight',
        desc: 'One backend across customer, restaurant and admin apps keeps menus, orders and subscriptions in sync.',
      },
    ],
    stepsHeading: 'How NahiQ works',
    steps: [
      { title: 'Customer discovers', desc: 'Customers find nearby restaurants and browse the live menu in the app.' },
      { title: 'Orders & pays ahead', desc: 'They place an advance order and pay online via UPI or card.' },
      { title: 'Restaurant prepares', desc: 'The order lands in the restaurant app with The details needed to prepare it for the pickup time.' },
      { title: 'Pickup at the counter', desc: 'The customer walks in and picks up the ready order - settlement follows weekly with a clear ledger.' },
    ],
    faqs: [
      {
        q: 'Does NahiQ deliver food?',
        a: 'No - NahiQ is pickup-first by design. Customers order in advance and pick up from the restaurant, so there are no delivery logistics or rider costs for anyone.',
      },
      {
        q: 'How do I get started?',
        a: 'Join the launch list through the contact page, or register as a restaurant partner and our team will walk you through onboarding. NahiQ is free for customers; restaurants subscribe.',
      },
      {
        q: 'Is there a per-order commission?',
        a: 'No per-order commission at launch. Enquire through the contact page and our team will walk you through onboarding.',
      },
      {
        q: 'How do restaurants receive online payments?',
        a: 'Customers pay online via UPI and cards, and restaurants receive weekly settlements with a transparent ledger of every order.',
      },
    ],
    imageAlt: 'NahiQ product banner for pickup-first restaurant discovery and advance ordering',
    ctas: [
      { label: 'Join launch list', href: contactHref('NahiQ', 'Join the NahiQ launch list') },
      { label: 'Become a restaurant partner', href: contactHref('NahiQ', 'Become a NahiQ restaurant partner') },
    ],
  },
  {
    slug: 'orynez-learn',
    name: 'Orynez Learn',
    tag: 'Learning Management System',
    status: 'Live platform',
    headline: 'Learn. Grow. Achieve.',
    tagline: 'Practical, expert-led tech education - guided video courses with quizzes and certificates.',
    overview:
      'Orynez Learn is our learning management system: expert-led video courses organised into guided chapters, with quizzes, progress tracking, notes, notifications and verified certificates. The Python Programming complete beginner course is in the catalogue now, with student, admin and super-admin portals on one platform.',
    audience: 'For learners building real tech skills, and teams that teach them.',
    accent: '#7C3AED',
    accent2: '#6366F1',
    image: ORYNEZ_LEARN_IMAGE,
    highlights: ['Guided chapters & episodes', 'Quizzes & verified certificates', 'Python course live now'],
    cardPoints: [
      'Video courses with guided chapters and episode progress',
      'Quizzes, notes, notifications and verified certificates',
      'Student, admin and super-admin portals',
    ],
    featuresHeading: 'Built for learners who finish courses',
    features: [
      {
        icon: PlayCircle,
        title: 'Guided Video Courses',
        desc: 'Courses are organised into chapters and episodes with progress tracking, so learners can see where they are in the course.',
      },
      {
        icon: BookOpenCheck,
        title: 'Quizzes That Check Understanding',
        desc: 'Assessments check understanding chapter by chapter, before small gaps become big ones.',
      },
      {
        icon: Award,
        title: 'Verified Certificates',
        desc: 'Completed courses earn verifiable certificates learners can share with confidence.',
      },
      {
        icon: NotebookPen,
        title: 'Notes & Notifications',
        desc: 'Personal notes, announcements and reminders keep learners moving without losing their place.',
      },
      {
        icon: GraduationCap,
        title: 'Student Dashboard',
        desc: 'My courses, progress and certificates in one clean dashboard designed for daily learning.',
      },
      {
        icon: LayoutDashboard,
        title: 'Admin & Super-Admin Portals',
        desc: 'Admins manage courses, enrollments and reports; super-admins oversee the whole platform.',
      },
    ],
    stepsHeading: 'How learning works',
    steps: [
      { title: 'Enrol in a course', desc: 'Pick a course from the catalogue - Python Programming for complete beginners is live now.' },
      { title: 'Learn chapter by chapter', desc: 'Watch guided video lessons in order, with progress saved episode by episode.' },
      { title: 'Check with quizzes', desc: 'Short quizzes confirm each chapter before you move to the next.' },
      { title: 'Earn your certificate', desc: 'Finish the course and receive a verified certificate of completion.' },
    ],
    faqs: [
      {
        q: 'What courses are available?',
        a: 'Python Programming - a complete beginner course organised into 10 chapters - is live in the catalogue now, with more courses being added.',
      },
      {
        q: 'How is a course structured?',
        a: 'Every course is split into guided chapters and video episodes, with quizzes and progress tracking so you always know what comes next.',
      },
      {
        q: 'Do I get a certificate?',
        a: 'Yes. Completing a course earns a verified certificate you can share.',
      },
      {
        q: 'How do I start learning?',
        a: 'Explore Orynez Learn from this site, create your account, and enrol - your dashboard keeps courses, notes and progress in one place.',
      },
    ],
    imageAlt: 'Orynez Learn product banner for guided video courses with quizzes and certificates',
    ctas: [
      { label: 'Explore course', href: '/learn' },
      { label: 'Request access', href: contactHref('Orynez Learn', 'Request access to Orynez Learn') },
    ],
  },
  {
    slug: 'trivon',
    name: 'Trivon',
    tag: 'Smart PG (Paying Guest) Management',
    status: 'Launching soon',
    headline: 'Digital management for modern living.',
    tagline: 'Smart PG (paying guest) management for India - meals, billing, residents and staff in one system.',
    overview:
      'Trivon is a smart PG (paying guest) management platform for India: QR meal tokens, automated billing and dues tracking, maintenance tickets, resident experience, staff and payroll, and multi-PG operations - owner, staff and resident views in one system instead of registers and spreadsheets.',
    audience: 'For PG (paying guest) owners and operators running one property or many.',
    accent: '#EA580C',
    accent2: '#F59E0B',
    image: TRIVON_IMAGE,
    highlights: ['QR meal tokens', 'Automated billing & dues', 'Multi-PG operations'],
    cardPoints: [
      'QR meal tokens and smart food management',
      'Automated billing, dues ageing and payroll',
      'Billing, meals and residents in one system',
    ],
    featuresHeading: 'Run the whole PG from one place',
    features: [
      {
        icon: QrCode,
        title: 'QR Meal Tokens',
        desc: 'Residents scan for meals with QR tokens - food counts stay accurate without paper coupons or guesswork.',
      },
      {
        icon: ReceiptText,
        title: 'Billing & Dues Ageing',
        desc: 'Monthly billing runs, payment tracking and dues ageing show who owes what, and since when.',
      },
      {
        icon: BedDouble,
        title: 'Bed Map & Resident 360',
        desc: 'See beds, rooms and residents at a glance, with the resident profile in one view.',
      },
      {
        icon: ClipboardList,
        title: 'Maintenance Tickets',
        desc: 'Resident complaints become tracked tickets with clear status, so requests are easier to follow up.',
      },
      {
        icon: Users,
        title: 'Staff & Payroll',
        desc: 'Staff records, attendance and payroll runs handled inside the same system as resident operations.',
      },
      {
        icon: Building2,
        title: 'Multi-PG Operations',
        desc: 'Operate several properties from one account, with owner, staff and resident roles kept separate.',
      },
    ],
    stepsHeading: 'How Trivon works',
    steps: [
      { title: 'Set up your PG', desc: 'Add rooms, beds and residents - the bed map becomes your live occupancy view.' },
      { title: 'Residents move in digital', desc: 'Residents get their own view for meals, dues, notices and maintenance requests.' },
      { title: 'Monthly billing runs', desc: 'Run monthly billing in a few clicks and track payments and dues ageing as they update.' },
      { title: 'Operate with a clear view', desc: 'Meals, tickets, staff and payroll stay visible to owners across their properties.' },
    ],
    faqs: [
      {
        q: 'Who is Trivon for?',
        a: 'PG (paying guest) owners and operators in India, from a single property to multi-PG operations. Enquire through the contact page for a walkthrough.',
      },
      {
        q: 'How do meal tokens work?',
        a: 'Residents use QR meal tokens at serving time, so meal counts are recorded accurately instead of relying on registers.',
      },
      {
        q: 'Does Trivon handle billing and dues?',
        a: 'Yes - monthly billing runs, payment status and dues ageing are built in, along with staff and payroll on higher plans.',
      },
      {
        q: 'Can residents raise maintenance issues?',
        a: 'Yes. Residents raise maintenance tickets from their own view, and staff track them to closure with clear status. SOS is included for emergencies.',
      },
    ],
    imageAlt: 'Trivon product banner for PG (paying guest) meals, billing and resident management',
    ctas: [
      { label: 'Join early access', href: contactHref('Trivon', 'Join Trivon early access') },
    ],
  },
  {
    slug: 'rivaa',
    name: 'Rivaa',
    tag: 'Salon & Beauty ERP',
    status: 'In development / early access',
    headline: 'Salon & beauty business management, reimagined.',
    tagline: 'A management platform being built for salons and beauty businesses.',
    overview:
      'Rivaa is a management platform for salons and beauty businesses, in active development at Orynez. It is being built around the daily reality of salon operations - appointments, clients, staff and billing in one place. Detailed specifications, early-access availability and roadmap details are shared on enquiry.',
    audience: 'For salons and beauty businesses that want operations without the register book.',
    accent: '#DB2777',
    accent2: '#F59E0B',
    image: RIVAA_IMAGE,
    highlights: ['In active development', 'Early access on enquiry', 'Built by the Orynez product team'],
    cardPoints: [
      'Appointments, clients, staff and billing in one system',
      'Designed around real salon workflows',
      'Early access and roadmap details on enquiry',
    ],
    featuresHeading: 'What we are building',
    features: [
      {
        icon: CalendarCheck2,
        title: 'Appointments & Scheduling',
        desc: 'A clear day view of bookings across chairs, services and staff, designed to help avoid double-bookings.',
      },
      {
        icon: HeartHandshake,
        title: 'Client Records',
        desc: 'Client history, preferences and visit records kept together, so regulars feel remembered.',
      },
      {
        icon: Users,
        title: 'Staff Management',
        desc: 'Staff schedules and service assignments organised in the same place as the appointment book.',
      },
      {
        icon: IndianRupee,
        title: 'Billing & Payments',
        desc: 'Fast billing at checkout with a clear record of services, packages and payments.',
      },
      {
        icon: Sparkles,
        title: 'Premium, Calm Interface',
        desc: 'Designed to match the feel of a premium salon - clean, quick and easy for front-desk staff.',
      },
      {
        icon: BarChart3,
        title: 'Business Visibility',
        desc: 'Owners see how the business is doing without chasing registers at closing time.',
      },
    ],
    stepsHeading: 'How early access works',
    steps: [
      { title: 'Tell us about your salon', desc: 'Share your services, team size and how you manage bookings today.' },
      { title: 'See the roadmap', desc: 'We walk you through what is built, what is coming, and where your feedback fits.' },
      { title: 'Join early access', desc: 'Early salons help shape Rivaa before public launch and get onboarded first.' },
      { title: 'Launch with support', desc: 'We help set up services, staff and billing so day one runs smoothly.' },
    ],
    faqs: [
      {
        q: 'Is Rivaa available today?',
        a: 'Rivaa is in active development. Early-access availability and the current roadmap are shared on enquiry.',
      },
      {
        q: 'Who is Rivaa being built for?',
        a: 'Salons and beauty businesses that manage appointments, clients, staff and billing - and want them in one system instead of registers and chats.',
      },
      {
        q: 'How do I get started?',
        a: 'Enquire through the contact page and our team will walk you through the right setup for your salon.',
      },
      {
        q: 'Can my salon influence the product?',
        a: 'Yes - early-access salons give feedback while Rivaa is being built, so workflows match how salons actually run.',
      },
    ],
    imageAlt: 'Rivaa product banner for salon appointments, clients, staff and billing',
    ctas: [
      { label: 'Register interest', href: contactHref('Rivaa', 'Register interest in Rivaa') },
    ],
  },
  {
    slug: 'unifloq',
    name: 'Unifloq',
    tag: 'All-in-One Operations Platform',
    status: 'Active platform',
    headline: 'Consolidate your business operations.',
    tagline: 'Employees, payroll, projects and team communication in one unified platform.',
    overview:
      'Unifloq consolidates core business operations into a single environment - employee records and HR, payslips and salary processing, project timelines and boards, and team chat with channels and direct messages - instead of scattering them across disconnected tools.',
    audience: 'For teams that want HR, payroll, projects and chat under one roof.',
    accent: '#2563EB',
    accent2: '#7C3AED',
    image: UNIFLOQ_IMAGE,
    highlights: ['HR, payroll & projects together', 'Team chat built in', 'One login for operations'],
    cardPoints: [
      'Employee Management - HR records, onboarding, attendance, leave',
      'Payslip Management - salary processing, payslips, reports',
      'Project Management & Team Chat in the same platform',
    ],
    featuresHeading: 'Four tools, one platform',
    features: [
      {
        icon: UserRoundCheck,
        title: 'Employee Management',
        desc: 'Centralised HR records, onboarding, attendance and leave - one directory for the whole team.',
      },
      {
        icon: ReceiptText,
        title: 'Payslip Management',
        desc: 'Salary processing, payslips and reports handled where employee records already live.',
      },
      {
        icon: ClipboardList,
        title: 'Project Management',
        desc: 'Tasks, timelines, boards and deadlines keep delivery visible to the team involved.',
      },
      {
        icon: MessagesSquare,
        title: 'Team Chat',
        desc: 'Channels, direct messages and file sharing next to the work - not in a separate app.',
      },
      {
        icon: BellRing,
        title: 'Attendance & Leave',
        desc: 'Attendance and leave requests tracked in one place, with consistent records.',
      },
      {
        icon: LayoutDashboard,
        title: 'Unified Dashboard',
        desc: 'One login and one dashboard across people, pay, projects and communication.',
      },
    ],
    stepsHeading: 'How Unifloq fits your team',
    steps: [
      { title: 'Set up your organisation', desc: 'Add departments and employees - records, roles and access in one place.' },
      { title: 'Run people operations', desc: 'Attendance, leave and onboarding flow through the same system every day.' },
      { title: 'Process payroll in place', desc: 'Salary runs and payslips generated from the records you already maintain.' },
      { title: 'Deliver projects together', desc: 'Boards, timelines and team chat keep work and conversation connected.' },
    ],
    faqs: [
      {
        q: 'What does Unifloq replace?',
        a: 'The usual scatter of separate tools for HR records, payslips, project boards and team chat - Unifloq consolidates them into one platform.',
      },
      {
        q: 'Who is Unifloq for?',
        a: 'Teams that want employee management, payroll, projects and communication under one roof, with one login for operations.',
      },
      {
        q: 'How do I get started?',
        a: 'Enquire through the contact page and our team will walk you through the right setup for your team.',
      },
      {
        q: 'Can it be tailored to our workflow?',
        a: 'Yes - deployment and configuration are scoped to your organisation during enquiry.',
      },
    ],
    imageAlt: 'Unifloq product banner for employee management, payroll, projects and team chat',
    ctas: [
      { label: 'Book a demo', href: contactHref('Unifloq', 'Book a Unifloq demo') },
    ],
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
