/**
 * FAQ content shared by the homepage (short list) and the Help page (full).
 *
 * Sources (see docs/API_INTEGRATION.md for the research report):
 * - parcel.indianrail.gov.in homepage FAQ (Q5 PRR on PWB/LT, Q6 arrival via
 *   train running status, Q7 collection time limit and wharfage).
 * - Railway Board Freight Marketing Circular No. 27 of 2026 (Rail Parcel App).
 * Answers that could not be confirmed carry `unconfirmed` text and are shown
 * with a "please confirm with Indian Railways" label.
 */
export interface FaqItem {
  id: string;
  question: string;
  answer: readonly string[];
  unconfirmed?: string;
  /** Show on the homepage summary. */
  featured?: boolean;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "what-is-prr",
    question: "What is a PRR number?",
    featured: true,
    answer: [
      "PRR stands for Progressive Reference Record. It is the 10-digit reference number Indian Railways generates when a parcel or luggage consignment is booked, and it is used to check the status of that consignment.",
    ],
  },
  {
    id: "where-is-prr",
    question: "Where can I find my PRR?",
    featured: true,
    answer: [
      "According to the official parcel portal, the PRR is printed on the Parcel Way Bill (PWB) or Luggage Ticket (LT) given to the person who booked the parcel (the consignor).",
      "If you are receiving a parcel, ask the sender for the PRR from their receipt.",
    ],
  },
  {
    id: "prr-vs-pnr",
    question: "What is the difference between PRR and PNR?",
    featured: true,
    answer: [
      "A PRR identifies a parcel or luggage consignment. A PNR (Passenger Name Record) identifies a passenger ticket reservation.",
      "This app only works with PRR numbers. A PNR will not find a parcel, and a PRR will not show a train ticket.",
    ],
  },
  {
    id: "how-to-track",
    question: "How do I track a parcel?",
    featured: true,
    answer: [
      "Enter your 10-digit PRR on the home page and select “Track on official portal”. We copy the PRR and open parcel.indianrail.gov.in in a new tab.",
      "On the official portal, paste the PRR, answer the security question and select Track Now. The status shown there comes directly from Indian Railways.",
    ],
  },
  {
    id: "why-captcha",
    question: "Why does the official portal ask a security question (CAPTCHA)?",
    answer: [
      "The official tracking form asks you to solve a short arithmetic question before it shows a result. CAPTCHAs are commonly used to make sure a person, not an automated program, is making the request.",
      "We do not solve or skip the CAPTCHA for you. Completing it yourself on the official site is part of using the railway’s service as intended.",
    ],
    unconfirmed:
      "Indian Railways has not published its specific reason for using a CAPTCHA on the parcel tracking form.",
  },
  {
    id: "not-recognised",
    question: "What if my PRR is not recognised?",
    answer: [
      "Our app only checks the format: exactly 10 digits and not all zeros. A correctly formatted number is not proof that a parcel exists.",
      "If the official portal does not recognise your PRR, re-check each digit against your receipt, and confirm the number with the sender or the parcel office at the booking station.",
    ],
    unconfirmed:
      "How long a PRR remains searchable after delivery, and what the portal shows for an expired PRR, has not been published.",
  },
  {
    id: "arrival-collection",
    question: "What do parcel arrival and collection mean?",
    answer: [
      "Arrival means the consignment has reached the destination station. Collection means the consignee (the receiver) has taken delivery of it from the parcel office.",
      "The official portal’s FAQ says parcel arrival details can be checked through the running status of the train the parcel was loaded on. A train’s position is an estimate of where the parcel is, not a confirmed parcel scan.",
    ],
  },
  {
    id: "wharfage",
    question: "What is wharfage?",
    answer: [
      "Wharfage is a charge for leaving a parcel at the railway premises beyond the free time allowed for collection. The official portal says there is a time limit within which the consignee must collect a parcel to avoid wharfage charges.",
    ],
    unconfirmed:
      "The free time and the charge rates are set by Indian Railways’ rules. Check them with the destination parcel office before you plan collection.",
  },
  {
    id: "rail-parcel-app",
    question: "What is the Rail Parcel App?",
    answer: [
      "The Railway Board has issued policy guidelines (Freight Marketing Circular No. 27 of 2026) for a “Rail Parcel App – Ghar se Ghar Tak”: an app and website for booking parcels online with optional pickup and delivery by authorised logistics partners, with tracking and status notifications.",
      "The circular names eight launch cities (Delhi, Mumbai, Kolkata, Chennai, Ahmedabad, Hyderabad, Bangalore and Pune) and says the implementation date will be announced after testing by CRIS. This app is not connected to it.",
    ],
    unconfirmed: "Whether the Rail Parcel App is available in your city, and from when.",
  },
  {
    id: "why-redirect",
    question: "Why does this app send me to the official portal?",
    answer: [
      "No public, officially supported parcel tracking API is available to independent apps, and the official tracking form is protected by a CAPTCHA. Fetching results automatically would mean bypassing that protection, which we will not do.",
      "Sending you to the official portal keeps the railway as the single source of truth and keeps your lookup between you and Indian Railways. If Indian Railways approves official data access in future, we may show results here.",
    ],
  },
];
