/**
 * English strings. This file is the source of truth for the dictionary
 * shape: `hi.ts` must provide every key (enforced by the `Dictionary` type).
 *
 * Placeholders: {name} is replaced with a value; **text** is rendered bold.
 *
 * FAQ sources (see docs/API_INTEGRATION.md for the research report):
 * - parcel.indianrail.gov.in homepage FAQ (PRR on PWB/LT, arrival via train
 *   running status, collection time limit and wharfage).
 * - Railway Board Freight Marketing Circular No. 27 of 2026 (Rail Parcel App).
 * Answers that could not be confirmed carry `unconfirmed` text.
 */

export interface ContentSectionData {
  title: string;
  paragraphs?: string[];
  list?: string[];
  after?: string[];
  /** Render the first paragraph as a highlighted callout. */
  callout?: boolean;
}

export interface FaqItemData {
  id: string;
  question: string;
  answer: string[];
  unconfirmed?: string;
  featured?: boolean;
}

export const en = {
  meta: {
    siteName: "Indian Railway Parcel Tracker",
    shortName: "Parcel Tracker",
    homeTitle: "Indian Railway Parcel Tracker: continue to official PRR parcel tracking",
    description:
      "Enter or scan your 10-digit PRR number and continue to the official Indian Railways parcel tracking facility. An independent assistance tool, not affiliated with Indian Railways.",
  },

  /** Strings used by client components. Passed to the browser once per page. */
  ui: {
    common: {
      skipToMain: "Skip to main content",
      independenceStatement:
        "This is an independent parcel tracking assistance application. It is not affiliated with, endorsed by or operated by Indian Railways, CRIS or the Ministry of Railways.",
      opensNewTab: " (official Indian Railways site, opens in a new tab)",
      unconfirmedLabel: "Please confirm with Indian Railways: ",
      logoTagline: "Indian Railways PRR · Independent",
      close: "Close",
    },
    nav: {
      track: "Track",
      help: "Help & FAQ",
      about: "About",
      privacy: "Privacy",
      disclaimer: "Disclaimer",
      mainLabel: "Main",
      footerLabel: "Footer",
      mobileLabel: "Mobile",
      menu: "Menu",
      themeHeading: "Theme",
      languageHeading: "Language",
    },
    theme: {
      group: "Colour theme",
      system: "Use system theme",
      light: "Use light theme",
      dark: "Use dark theme",
    },
    language: {
      group: "Language",
      switchTo: "Switch to {language}",
    },
    form: {
      formLabel: "Parcel tracking",
      label: "PRR number",
      counter: "{count}/{total} digits",
      hint: "The 10-digit number printed on your Parcel Way Bill (PWB) or Luggage Ticket (LT).",
      placeholder: "e.g. 1234567890",
      clear: "Clear PRR number",
      notice: "Only digits 0–9 are allowed. Other characters were removed.",
      remember: "Remember my searches on this device",
      rememberHint: "Saved only in this browser. Never sent to any server. You can clear it at any time.",
      storageBlocked: "Your browser is blocking local storage, so history can’t be saved.",
      submit: "Track on official portal",
      scan: "Scan receipt",
      ready: "Ready to go",
      progressLabel: "{count} of {total} digits entered",
      officialNotice:
        "You’ll be taken to the official Indian Railways parcel portal in a new tab to complete the lookup. This app doesn’t fetch or display parcel status itself.",
      errors: {
        empty: "Enter your 10-digit PRR number.",
        non_numeric: "A PRR number contains digits (0–9) only.",
        too_short: "A PRR number has exactly 10 digits. This one is too short.",
        too_long: "A PRR number has exactly 10 digits. This one is too long.",
        all_zeros: "A PRR number cannot be all zeros.",
      },
    },
    handoff: {
      heading: "Continue on the official portal",
      stepChecked: "PRR format checked",
      opened: "The official Indian Railways parcel portal opened in a new tab.",
      blocked: "Your browser blocked the new tab. Use the **Open official portal** button below.",
      copied: "PRR {prr} copied to your clipboard.",
      notCopied: "We couldn’t copy automatically. Your PRR is {prr}. Use **Copy PRR** or type it in.",
      copyFailed: "Copy failed. Please select the number and copy it manually.",
      yourTurn: "Your turn on the official portal",
      instructions: [
        "Paste your PRR into the PRR number field.",
        "Answer the portal’s security question (CAPTCHA).",
        "Select **Track Now** to see the status the railway provides.",
      ],
      openPortal: "Open official portal",
      copyPrr: "Copy PRR",
      copiedButton: "Copied",
      saved: "Saved to your on-device history.",
      notSaved: "Not saved to history. Turn on “Remember my searches” to keep it on this device.",
      announceOpened: "The official parcel portal opened in a new tab.",
      announceBlocked: "Your browser blocked the new tab. Use the Open official portal button.",
      announceCopied: "PRR {prr} copied.",
      announceNotCopied: "The PRR could not be copied automatically.",
    },
    share: {
      button: "Share",
      buttonFor: "Share PRR {prr}",
      title: "Indian Railways parcel PRR {prr}",
      message:
        "Track my Indian Railways parcel. PRR: {prr}. Open {portal}, enter the PRR, answer the security question and select Track Now.",
      shared: "Shared.",
      copied: "Share message copied. Paste it into any app.",
      failed: "Couldn’t share. Copy the PRR instead.",
    },
    history: {
      heading: "Recent searches",
      privacyNote: "Stored only on this device, never sent to a server.",
      clearAll: "Clear all",
      loading: "Loading your saved searches…",
      emptyTitle: "No saved searches",
      emptyEnabled: "PRRs you track will appear here for quick reuse.",
      emptyDisabled: "Turn on “Remember my searches” to keep PRRs here for quick reuse.",
      emptyBlocked: "Your browser is blocking local storage, so searches can’t be remembered.",
      listLabel: "Saved PRR numbers",
      searched: "Searched {date}",
      trackAgain: "Track again",
      trackAgainSr: " PRR {prr} on the official portal",
      remove: "Remove PRR {prr} from history",
      clearTitle: "Clear search history?",
      clearOne: "This removes the 1 saved PRR from this browser. It can’t be undone.",
      clearMany: "This removes all {count} saved PRRs from this browser. It can’t be undone.",
      cancel: "Cancel",
      confirmClear: "Clear history",
    },
    scan: {
      title: "Scan your receipt",
      intro: "Take a clear photo of your Parcel Way Bill or Luggage Ticket. We’ll look for 10-digit numbers you can use as your PRR.",
      privacy: "The photo is read on your device. It is never uploaded or saved.",
      takePhoto: "Take photo",
      chooseImage: "Choose image",
      firstUse: "The first scan downloads the reading engine (about 7 MB) from this website. Later scans are faster.",
      loadingEngine: "Preparing the reader…",
      reading: "Reading your receipt…",
      progress: "{percent}% done",
      previewAlt: "Your receipt photo",
      foundOne: "We found 1 possible PRR. Check it against your receipt.",
      foundMany: "We found {count} possible PRRs. Pick the one printed as PRR on your receipt.",
      none: "We couldn’t find a 10-digit number. Try a sharper, well-lit photo, or type the PRR.",
      error: "The photo couldn’t be read. Try another photo, or type the PRR.",
      notImage: "That file isn’t an image. Choose a photo of your receipt.",
      labelled: "Next to “PRR”",
      maybePhone: "May be a phone number",
      use: "Use {prr}",
      tryAnother: "Try another photo",
      filled: "PRR {prr} filled in from your receipt. Check it, then select Track on official portal.",
    },
    notFound: {
      title: "Page not found",
      body: "This page doesn’t exist. If you were looking for a parcel, start from the PRR form.",
      cta: "Go to parcel tracking",
    },
  },

  home: {
    badge: "Indian Railways parcels · PRR numbers only",
    title: "Track Your Indian Railways Parcel",
    titleLead: "Track Your",
    titleAccent: "Indian Railways Parcel",
    subtitle: "Enter your 10-digit PRR number to access the official Indian Railways parcel tracking facility.",
    pills: ["Scan your receipt", "Share with the receiver", "English & हिन्दी"],
    featuresHeading: "Made for the parcel counter queue",
    featuresIntro: "Everything you need to get from a paper receipt to the official status in seconds.",
    features: [
      { title: "Scan, don’t type", body: "Point your camera at the receipt and pick the PRR. The photo never leaves your phone." },
      { title: "Share with the receiver", body: "Send the PRR and tracking steps on WhatsApp, SMS or any app in one tap." },
      { title: "हिन्दी में भी", body: "Use the whole app in English or Hindi. Switch any time from the header." },
      { title: "Private by design", body: "No account needed. Your PRR is never sent to a server and is hidden from our usage analytics." },
    ],
    howHeading: "How it works",
    howIntro:
      "Indian Railways shows parcel status on its own portal, behind a short security question. We make getting there quicker and keep the lookup on the official site.",
    steps: [
      { title: "Enter or scan your PRR", body: "Type the 10-digit PRR from your Parcel Way Bill or Luggage Ticket, or scan it. We check the format first." },
      { title: "We copy it and open the portal", body: "Your PRR is copied and parcel.indianrail.gov.in opens in a new tab." },
      { title: "Finish on the official site", body: "Paste the PRR, answer the security question and select Track Now. The status comes from Indian Railways." },
    ],
    stepLabel: "Step {n}: ",
    doesHeading: "What this app does",
    does: [
      "Checks that your PRR has the correct 10-digit format",
      "Copies the PRR and opens the official portal for you",
      "Reads the PRR from a receipt photo, on your device",
      "Remembers recent PRRs on your device, if you choose",
    ],
    doesNotHeading: "What it doesn’t do",
    doesNot: [
      "Fetch or display parcel status itself",
      "Solve or skip the official portal’s security question",
      "Upload your photo or send your PRR to any server, analytics or advertiser",
    ],
    faqHeading: "Frequently asked questions",
    allHelp: "All help topics",
  },

  footer: {
    statusFrom: "Parcel status comes only from the official portal: {portal}",
    noTracking: "No account. Usage analytics by Microsoft Clarity, with your PRR hidden. Search history and receipt photos stay on your device.",
  },


  pages: {
    help: {
      metaTitle: "Help & FAQ",
      metaDescription:
        "What a PRR number is, where to find it, how it differs from a PNR, and how to check an Indian Railways parcel on the official portal.",
      eyebrow: "Help",
      title: "Help & frequently asked questions",
      intro: "Answers about PRR numbers and checking parcel status. Parcel status itself is only available on the official portal, {portal}.",
      outro:
        "Answers marked “Please confirm with Indian Railways” could not be verified against an official source. Rules and charges can change; the parcel office at your booking or destination station has the final word. Ready to look up a parcel? {link}.",
      outroLink: "Enter your PRR",
    },
    about: {
      metaTitle: "About",
      metaDescription:
        "Why Indian Railway Parcel Tracker exists, who it is for, and how it helps you reach the official Indian Railways parcel tracking facility.",
      eyebrow: "About",
      title: "About Indian Railway Parcel Tracker",
      intro: "A small, privacy-first helper for checking an Indian Railways parcel with its PRR number.",
      sections: [
        {
          title: "Purpose",
          paragraphs: [
            "Checking a railway parcel means finding the 10-digit PRR on a paper receipt, opening the right website and typing the number correctly. This app makes that quicker on any device: it reads or checks the number, copies it for you and opens the official tracking portal in one step.",
          ],
        },
        {
          title: "Who it is for",
          list: [
            "People who have booked a parcel or luggage consignment and want to check on it.",
            "Receivers who have been given a PRR by the sender.",
            "Small businesses that send goods by rail and check several PRRs, using the on-device history.",
          ],
        },
        {
          title: "How it helps",
          paragraphs: [
            "The lookup itself always happens on {portal}, where you answer the portal’s security question and see the status Indian Railways provides. We do not fetch, store or display parcel status, and we never place your PRR in a link or send it to a server.",
          ],
        },
        {
          title: "Independent status",
          paragraphs: [
            "**This is an independent parcel tracking assistance application. It is not affiliated with, endorsed by or operated by Indian Railways, CRIS or the Ministry of Railways.**",
            "There is no partnership or official arrangement with Indian Railways. Railway names are used only to describe what the app helps with, and no official logos or emblems are used.",
          ],
        },
        {
          title: "What may come next",
          paragraphs: [
            "If Indian Railways approves official data access for independent apps, a future version may show parcel status here. Until then, the official portal remains the only source of parcel information.",
          ],
        },
      ] as ContentSectionData[],
    },
    privacy: {
      metaTitle: "Privacy",
      metaDescription:
        "What information the parcel tracker processes, how receipt scanning and on-device PRR history work, and how to delete your data.",
      eyebrow: "Privacy",
      title: "Privacy",
      intro: "We have no accounts and no server-side storage. We use Microsoft Clarity to see how the site is used. Here is exactly what happens.",
      sections: [
        {
          title: "Information processed",
          list: [
            "**Your PRR number**, while you type or scan it, to check its format. This happens in your browser.",
            "**Your preferences**: colour theme and whether to remember searches, stored in your browser.",
            "**Standard web server logs** kept by the hosting provider when your browser loads our pages (such as IP address, time and page requested). Our pages never include your PRR in their address, so it does not appear in these logs.",
          ],
          after: ["We do not ask for, collect or store names, phone numbers, addresses, payment details or ID documents."],
        },
        {
          title: "Receipt scanning",
          paragraphs: [
            "When you scan a receipt, the photo is read **on your device** by a text-recognition engine that our website sends to your browser. The photo is never uploaded, and it is discarded when you close the scanner.",
            "Receipts can show other numbers, such as phone numbers. We only offer 10-digit numbers for you to choose from, and nothing is used until you pick one. The reading engine is stored by your browser so the next scan is faster; clearing this site’s data removes it.",
          ],
        },
        {
          title: "On-device search history",
          paragraphs: [
            "History is **off until you turn it on** with “Remember my searches on this device”. When it is on, each PRR you track is saved with the date and time of the search, up to the 20 most recent. It is stored in your browser’s Local Storage and is never sent to our server or anyone else.",
            "Local Storage is not encrypted secure storage. Anyone who can use this browser profile, and any script running on this website, could read it. Don’t turn history on in a shared or public browser.",
          ],
        },
        {
          title: "Sharing",
          paragraphs: [
            "The Share button hands a message with your PRR to your device’s own share menu, or copies it. You choose the app and the person. Nothing passes through our servers.",
          ],
        },
        {
          title: "Deleting your data",
          list: [
            "Remove a single PRR with its delete button in “Recent searches”.",
            "Remove everything with “Clear all”.",
            "Turn off “Remember my searches” to stop saving new PRRs.",
            "Clearing this site’s data in your browser settings also removes history, preferences and the stored reading engine.",
          ],
        },
        {
          title: "Analytics and cookies",
          paragraphs: [
            "We use Microsoft Clarity to understand how people use the site, such as clicks, scrolling and which pages are visited, so we can improve it. Clarity records page interactions and sets its own cookies (for example _clck and _clsk) to recognise repeat visits. Data is processed by Microsoft under its privacy statement (privacy.microsoft.com).",
            "The PRR box, the hand-off steps, your search history and the receipt scanner are **hidden from these recordings**, so your PRR and receipt photo are never sent to Clarity. The PRR is never put in a page address either.",
            "We use no advertising. To opt out, block cookies for clarity.ms in your browser or use a content blocker.",
          ],
        },
        {
          title: "When you open the official railway portal",
          paragraphs: [
            "The “Track on official portal” button opens {portal} in a new tab. Our site asks your browser not to send a referrer, and we do not pass your PRR in the link: you paste it yourself. From that point you are on a website run by Indian Railways, and what it collects and how it handles it is governed by that site’s own policies, not ours. We cannot see what you enter there or the results it shows.",
          ],
        },
        {
          title: "Changes and contact",
          paragraphs: [
            "If this app ever starts processing more information, for example to support official status updates, this page will be updated before that change goes live. Questions about privacy can be raised through the project’s repository.",
          ],
        },
      ] as ContentSectionData[],
    },
    disclaimer: {
      metaTitle: "Disclaimer",
      metaDescription:
        "Indian Railway Parcel Tracker is an independent assistance app, not affiliated with Indian Railways, CRIS or the Ministry of Railways.",
      eyebrow: "Disclaimer",
      title: "Disclaimer",
      sections: [
        {
          title: "Independent application",
          callout: true,
          paragraphs: [
            "This is an independent parcel tracking assistance application. It is not affiliated with, endorsed by or operated by Indian Railways, CRIS or the Ministry of Railways.",
            "“Indian Railways”, “CRIS” and related names are used only to describe the service this app helps you reach. Their logos, emblems and trademarks are not used and belong to their respective owners.",
          ],
        },
        {
          title: "Source of parcel information",
          paragraphs: [
            "This app does not provide parcel status. All tracking results come from the official portal, {portal}, which you use directly. We are not responsible for the availability, accuracy or timeliness of information on that site.",
          ],
        },
        {
          title: "Format checks and scanning",
          paragraphs: [
            "The PRR check in this app confirms only that a number has 10 digits and is not all zeros. It does not confirm that a parcel with that PRR exists, has been booked, or is in transit.",
            "Receipt scanning can misread digits. Always compare the number with your receipt before you use it.",
          ],
        },
        {
          title: "General information",
          paragraphs: [
            "Help content is general guidance based on publicly available information and may become out of date. For charges, collection time limits, claims or anything about a specific consignment, contact the parcel office at the booking or destination station, or Indian Railways through its official channels.",
          ],
        },
      ] as ContentSectionData[],
    },
  },

  faq: [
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
        "If you are receiving a parcel, ask the sender for the PRR from their receipt. They can share it with you from this app.",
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
        "Enter or scan your 10-digit PRR on the home page and select “Track on official portal”. We copy the PRR and open parcel.indianrail.gov.in in a new tab.",
        "On the official portal, paste the PRR, answer the security question and select Track Now. The status shown there comes directly from Indian Railways.",
      ],
    },
    {
      id: "scan-receipt",
      question: "How does receipt scanning work?",
      answer: [
        "Select “Scan receipt”, then take or choose a photo of your Parcel Way Bill or Luggage Ticket. Your browser reads the text on your device and shows any 10-digit numbers it finds. Pick the one printed as the PRR.",
        "The photo is never uploaded. Scanning can misread digits, so always compare the number with your receipt.",
      ],
    },
    {
      id: "why-captcha",
      question: "Why does the official portal ask a security question (CAPTCHA)?",
      answer: [
        "The official tracking form asks you to solve a short arithmetic question before it shows a result. CAPTCHAs are commonly used to make sure a person, not an automated program, is making the request.",
        "We do not solve or skip the CAPTCHA for you. Completing it yourself on the official site is part of using the railway’s service as intended.",
      ],
      unconfirmed: "Indian Railways has not published its specific reason for using a CAPTCHA on the parcel tracking form.",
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
  ] as FaqItemData[],
};

export type Dictionary = typeof en;
export type UiDictionary = Dictionary["ui"];
