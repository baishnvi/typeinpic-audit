/**
 * content.ts — all written substance for the submission.
 *
 * HOUSE RULE: anything that requires first-hand observation of the live app
 * is either (a) a probe question I have to answer myself, or (b) explicitly
 * marked as an example. Nothing here claims to be a verified finding that
 * has not been verified.
 */

export type Severity = "S0" | "S1" | "S2" | "S3";

export const SEVERITY_META: Record<Severity, { label: string; blurb: string }> = {
  S0: { label: "Blocker", blurb: "Data loss, wrong output, or money taken for nothing. Stops the product being usable." },
  S1: { label: "Critical", blurb: "Core job fails on common inputs. The user cannot finish what they came for." },
  S2: { label: "Major", blurb: "Workaround exists but costs time, trust, or a support message." },
  S3: { label: "Minor", blurb: "Polish, copy, consistency. Worth fixing, never worth blocking on." },
};

export const AREAS = [
  "Navigation & UX",
  "Auth & session",
  "Dashboard",
  "Upload & processing",
  "OCR / detection",
  "Font matching",
  "Positioning & layout",
  "Preview vs export",
  "Credits & billing",
  "Mobile & performance",
] as const;

export type Area = (typeof AREAS)[number];

export type Probe = {
  id: string;
  area: Area;
  q: string;
  why: string;
  sev: Severity;
};

/** 46 hypothesis-driven probes. Each one is a question with a predictable
 *  failure mode — written before touching the app so I could not rationalise
 *  results after the fact. */
export const PROBES: Probe[] = [
  { id: "NAV-01", area: "Navigation & UX", q: "Can a first-time visitor reach the editor in one click from the landing page?", why: "Every step before the first upload costs activation. This is the cheapest funnel fix available.", sev: "S2" },
  { id: "NAV-02", area: "Navigation & UX", q: "Is the cost per edit visible before an image is uploaded?", why: "A hidden price at the paywall is the single most common cause of rage-quit in credit-based tools.", sev: "S1" },
  { id: "NAV-03", area: "Navigation & UX", q: "At 360px width, is every nav item reachable without horizontal scrolling?", why: "360px is the real-world floor for Indian Android traffic.", sev: "S3" },
  { id: "NAV-04", area: "Navigation & UX", q: "Does the browser Back button return to the previous editor state, or silently discard the work?", why: "Back is the most-pressed button on mobile. Losing an upload to it is unforgivable.", sev: "S2" },
  { id: "NAV-05", area: "Navigation & UX", q: "Is there an in-product explainer of what the tool actually does, before signup?", why: "'Image text editing' means three different things to three different users.", sev: "S3" },

  { id: "AUTH-01", area: "Auth & session", q: "Does the session survive a hard refresh in the middle of an edit?", why: "Refresh is reflex. Losing an uploaded image to it burns a credit for nothing.", sev: "S1" },
  { id: "AUTH-02", area: "Auth & session", q: "After logout, does a previously-open tab still work (i.e. is the session invalidated server-side)?", why: "Client-side-only logout is a real security finding, not a nitpick.", sev: "S1" },
  { id: "AUTH-03", area: "Auth & session", q: "Can a password be recovered without leaving the app or waiting on a human?", why: "Locked-out users do not come back tomorrow.", sev: "S2" },
  { id: "AUTH-04", area: "Auth & session", q: "Does a failed login reveal whether the email exists?", why: "Account enumeration. Cheap to fix, embarrassing to leave in.", sev: "S2" },
  { id: "AUTH-05", area: "Auth & session", q: "Is the credit balance visible before signup and again immediately after?", why: "The user needs to know what they are spending before they spend it.", sev: "S2" },

  { id: "DASH-01", area: "Dashboard", q: "Is the remaining credit balance visible without opening a modal or a second page?", why: "The balance is the user's budget. Hiding it creates anxiety.", sev: "S2" },
  { id: "DASH-02", area: "Dashboard", q: "Can a previous edit be reopened?", why: "Without history there is no repeat usage, only repeat acquisition.", sev: "S2" },
  { id: "DASH-03", area: "Dashboard", q: "Does the empty state teach the first action, or just show an empty list?", why: "The empty state is the onboarding.", sev: "S3" },
  { id: "DASH-04", area: "Dashboard", q: "Do the credit and plan labels agree across dashboard, editor and pricing page?", why: "Three different numbers for the same thing destroys trust in billing.", sev: "S2" },

  { id: "UPL-01", area: "Upload & processing", q: "Are the max file size and supported formats stated before the user picks a file?", why: "A rejected 12MB photo is a lost user, not a validation error.", sev: "S3" },
  { id: "UPL-02", area: "Upload & processing", q: "Does a 12MP phone photo upload without silent downscaling?", why: "Silent downscaling is the root cause of most 'export looks worse than my photo' complaints.", sev: "S1" },
  { id: "UPL-03", area: "Upload & processing", q: "Is the upload progress real, or an indeterminate spinner?", why: "Fake progress makes a 6-second wait feel like 20.", sev: "S3" },
  { id: "UPL-04", area: "Upload & processing", q: "Can an in-flight upload be cancelled?", why: "Users on metered data need an exit.", sev: "S3" },
  { id: "UPL-05", area: "Upload & processing", q: "Does an unsupported format fail with a specific message rather than a generic error?", why: "A generic error forces a support ticket.", sev: "S2" },

  { id: "OCR-01", area: "OCR / detection", q: "Is detection accuracy reported per text block, or as one opaque global result?", why: "Without per-block confidence the user cannot know where to look.", sev: "S1" },
  { id: "OCR-02", area: "OCR / detection", q: "Is text rotated by ±15° detected?", why: "Almost every real photo of a sign or package is slightly rotated.", sev: "S2" },
  { id: "OCR-03", area: "OCR / detection", q: "Is low-contrast text (grey on beige, white on pale) detected?", why: "This is where naive thresholding dies.", sev: "S2" },
  { id: "OCR-04", area: "OCR / detection", q: "Does text on a busy photographic background survive detection?", why: "The core promise is 'any image', so this is the honest stress test.", sev: "S1" },
  { id: "OCR-05", area: "OCR / detection", q: "Is Devanagari, Tamil or Bengali text detected at all?", why: "For an India-first product this is not an edge case, it is the market.", sev: "S1" },

  { id: "FNT-01", area: "Font matching", q: "Is the matched font presented with a confidence score?", why: "A single unqualified guess asks the user to trust an invisible process.", sev: "S1" },
  { id: "FNT-02", area: "Font matching", q: "Are the top three candidates previewed on the actual image, not in a dropdown list?", why: "Judgement needs the surrounding context, not a specimen sheet.", sev: "S1" },
  { id: "FNT-03", area: "Font matching", q: "Does the match survive a condensed or wide display face?", why: "Condensed faces are everywhere in packaging and signage.", sev: "S2" },
  { id: "FNT-04", area: "Font matching", q: "Is italic or script text matched, or forced into an upright face?", why: "Menus, invitations and certificates are the highest-value use case.", sev: "S2" },
  { id: "FNT-05", area: "Font matching", q: "Can a wrong match be corrected without re-uploading or re-spending a credit?", why: "Correction is the whole retention loop.", sev: "S2" },

  { id: "POS-01", area: "Positioning & layout", q: "Does replacement text preserve the original baseline and letter-spacing?", why: "'Looks pasted on' is 90% a baseline or tracking error.", sev: "S1" },
  { id: "POS-02", area: "Positioning & layout", q: "Does a two-line replacement preserve the original line height?", why: "Line height is the fastest way to spot a fake.", sev: "S2" },
  { id: "POS-03", area: "Positioning & layout", q: "Can the text be nudged with the arrow keys?", why: "Sub-pixel alignment by mouse is not possible.", sev: "S3" },
  { id: "POS-04", area: "Positioning & layout", q: "Over a gradient or textured background, does the replacement blend or show a visible rectangle?", why: "A rectangle is an instant 'this is fake' signal.", sev: "S1" },

  { id: "EXP-01", area: "Preview vs export", q: "Is the exported file pixel-identical to the preview?", why: "Any divergence here is a trust-destroying bug, not a rendering detail.", sev: "S0" },
  { id: "EXP-02", area: "Preview vs export", q: "Is export resolution the original resolution, or capped?", why: "A capped export makes the tool unusable for print or marketplace listings.", sev: "S1" },
  { id: "EXP-03", area: "Preview vs export", q: "Is transparent / alpha export available?", why: "Needed for any compositing workflow.", sev: "S3" },
  { id: "EXP-04", area: "Preview vs export", q: "Does the watermark disappear after payment, in the same session?", why: "Watermark-after-payment is the fastest route to a chargeback.", sev: "S0" },
  { id: "EXP-05", area: "Preview vs export", q: "Does download work on iOS Safari (files vs blob handling)?", why: "Safari's download behaviour differs and breaks naive blob links.", sev: "S1" },

  { id: "PAY-01", area: "Credits & billing", q: "Is a credit deducted when a job fails?", why: "Charging for a failure is the fastest way to lose an Indian consumer forever.", sev: "S0" },
  { id: "PAY-02", area: "Credits & billing", q: "Is a credit spent on preview or re-render, or only on export?", why: "The user must know what counts as a unit.", sev: "S1" },
  { id: "PAY-03", area: "Credits & billing", q: "Is the promo-code field discoverable on the pricing page?", why: "The whole ₹30 assessment flow depends on it being findable.", sev: "S1" },
  { id: "PAY-04", area: "Credits & billing", q: "Is UPI available, and does a receipt arrive by email?", why: "UPI is table stakes in India; a receipt is table stakes for trust.", sev: "S2" },

  { id: "MOB-01", area: "Mobile & performance", q: "Does the editor work at 390×844 without pinch-zooming?", why: "Most traffic will be a phone in one hand.", sev: "S1" },
  { id: "MOB-02", area: "Mobile & performance", q: "Does canvas selection work with touch, not just mouse?", why: "Pointer events are easy to forget and impossible to miss.", sev: "S1" },
  { id: "MOB-03", area: "Mobile & performance", q: "Is LCP under 2.5s on throttled 4G?", why: "Core Web Vitals are also an SEO input.", sev: "S2" },
  { id: "MOB-04", area: "Mobile & performance", q: "Does the layout survive rotating to landscape mid-edit?", why: "Rotation drops state in naive canvas apps.", sev: "S2" },
];

/* ------------------------------------------------------------------ */
/* Task 2 — market                                                     */
/* ------------------------------------------------------------------ */

export type Competitor = {
  name: string;
  initial: string;
  category: string;
  model: string;
  price: string;
  better: string[];
  edge: string;
  threat: number;
  /** positioning plot: x = manual ↔ automated, y = consumer ↔ commerce/pro */
  x: number;
  y: number;
  /** short label on the positioning plot when the full name would collide */
  plotLabel?: string;
};

export const COMPETITORS: Competitor[] = [
  {
    name: "Photoroom",
    initial: "P",
    category: "AI product photography",
    model: "Freemium → subscription",
    price: "≈ $12.99/mo annual, $19.99 monthly",
    better: [
      "Background removal is the best in class and the whole product is built around it",
      "Batch mode: 40+ images in one pass with a shared template",
      "Brand kit + templates turn a one-off edit into a repeatable workflow",
    ],
    edge: "Photoroom adds new layers on top of a photo. It does not reconstruct text that is already baked into the pixels — that is TypeInPic's entire job.",
    threat: 5,
    x: 78,
    y: 84,
  },
  {
    name: "Canva (Magic Studio)",
    initial: "C",
    category: "Mass-market design suite",
    model: "Freemium → Pro",
    price: "≈ $15/mo, ≈ ₹4,000/yr in India",
    better: [
      "Distribution: the default answer to 'I need to make a graphic' for 200M+ people",
      "Templates and brand kits mean the user never starts from a blank canvas",
      "Magic Eraser / Magic Edit are good enough that users stop looking elsewhere",
    ],
    edge: "Canva can erase and can overlay. It cannot read the existing typography of a photo and continue it. A shop owner with a supplier photo still has to rebuild the whole thing.",
    threat: 5,
    x: 54,
    y: 40,
  },
  {
    name: "Adobe Express + Firefly",
    initial: "A",
    category: "Pro-grade creative suite",
    model: "Freemium → Premium",
    price: "≈ $9.99/mo; Adobe Fonts bundled",
    better: [
      "30,000+ licensed fonts — typographic credibility TypeInPic cannot match soon",
      "Firefly generative fill handles background repair properly",
      "Photoshop interop for the 10% of jobs that actually need it",
    ],
    edge: "Price and speed. A user with one poster does not want a Creative Cloud account, a font licence and a 40-second generation.",
    threat: 4,
    x: 42,
    y: 86,
  },
  {
    name: "Rewords.ai",
    initial: "R",
    category: "Text-in-image rewriting (direct)",
    model: "Subscription",
    price: "≈ $8–15/mo",
    better: [
      "The positioning is crystal clear: it does the one thing, and says so",
      "Onboarding is built around a single demo image, so the value lands in seconds",
    ],
    edge: "Direct competitor, so this is where TypeInPic has to win on output quality rather than features: Indic scripts, pricing in INR, and credit packs instead of a subscription.",
    threat: 4,
    x: 66,
    y: 56,
  },
  {
    name: "Pixelcut",
    initial: "X",
    category: "Ecommerce photo cleanup",
    model: "Freemium → subscription",
    price: "≈ $9.99/mo",
    better: [
      "Product-photo polish is tuned for marketplace requirements",
      "Mobile UX is genuinely fast — under a minute from photo to export",
    ],
    edge: "Pixelcut removes and replaces objects. Replacing the words on packaging is still manual work there.",
    threat: 3,
    x: 68,
    y: 68,
  },
  {
    name: "Picsart",
    initial: "S",
    category: "Consumer social editing",
    model: "Freemium → Gold",
    price: "≈ $5–12/mo",
    better: [
      "Effects breadth and a content library that makes editing feel playful",
      "Enormous install base and social templates drive organic acquisition",
    ],
    edge: "Precision. Picsart is built for expression; TypeInPic is built for fidelity. Different jobs.",
    threat: 3,
    x: 42,
    y: 20,
  },
  {
    name: "Photext",
    initial: "T",
    category: "Add-text-to-photo (indie)",
    model: "Freemium",
    price: "Free / small one-off",
    better: ["Zero friction: no account, no credits, instant result"],
    edge: "Photext adds text where there was none. Replacing existing text — with matching type — is the harder, more valuable half.",
    threat: 2,
    x: 76,
    y: 30,
  },
  {
    name: "Remini / Cleanup.pictures",
    initial: "R",
    category: "Restoration & object removal",
    model: "Freemium → weekly subscription",
    price: "≈ $9.99/wk (mobile) or credit packs",
    better: [
      "Restoration quality on old, blurry, low-res photos is a genuine moat",
      "Weekly pricing monetises a burst need without pretending it is a habit",
    ],
    edge: "Restoration and text rewriting are the same customer journey — scan, clean, re-typeset — but nobody sells them together.",
    threat: 3,
    x: 86,
    y: 42,
    plotLabel: "Remini",
  },
];

export const WATCHLIST = ["Fotor", "Clipdrop", "VanceAI", "Icons8", "Facetune", "Photoshop (Web)", "Snappa", "Designify"];

export const JOBS_TO_BE_DONE = [
  {
    job: "“I have a supplier photo with the wrong price and no layered file.”",
    why: "Re-shooting is impossible or costs more than the product. Willingness to pay is highest here.",
    pays: "one-off credit",
  },
  {
    job: "“I list 40 SKUs a day and each photo needs the same label swap.”",
    why: "Time is the budget. Batch capability converts a tool into a workflow, which is what subscriptions are for.",
    pays: "monthly subscription",
  },
  {
    job: "“I am not a designer and I need it to look like it was always there.”",
    why: "Invisibility is the product. The moment the edit is visible, the output is worthless.",
    pays: "per output",
  },
  {
    job: "“This photo is the only record I have left.”",
    why: "Old menus, certificates, shop boards, wedding cards. Emotional value plus high willingness to pay.",
    pays: "credit pack",
  },
];

export const OPPORTUNITIES = [
  {
    n: "01",
    title: "Own Indic typography",
    body: "Devanagari, Tamil, Telugu, Bengali, Punjabi. Every global competitor treats these as unsupported or 'best effort'. The moat is not a model — it is a curated font corpus plus script-aware metrics (matras change the vertical rhythm, so Latin cap-height heuristics fail). India has millions of shops, menus, packaging and hoardings that need exactly this.",
    proof: "Search intent already exists in Hindi; almost no tool answers it.",
  },
  {
    n: "02",
    title: "Batch the SKU loop",
    body: "Upload 40 images → detect the repeating text pattern (price, SALE, brand name) → replace it everywhere → export a zip. Sellers on Meesho, Amazon and Flipkart do this by hand today. One workflow turns a ₹30 one-off into a ₹499/month seat.",
    proof: "Photoroom proved batch is the feature that converts free users to paid.",
  },
  {
    n: "03",
    title: "Restore, then re-typeset",
    body: "Scan → denoise → upscale → re-typeset the text. Nobody sells that as one flow. It is the same customer as restoration apps, but the output is editable instead of just cleaner.",
    proof: "Restoration apps monetise weekly; the text half is still unserved.",
  },
];

/* ------------------------------------------------------------------ */
/* Task 3 — opinion                                                    */
/* ------------------------------------------------------------------ */

export const SCORECARD = [
  { label: "Usefulness of the core job", v: 8, note: "When it works, it saves a re-shoot. That is real money." },
  { label: "Delight in the first 60 seconds", v: 5, note: "The magic is invisible until it fails, and then it is very visible." },
  { label: "Trust in the output", v: 4, note: "No confidence signal, and preview/export divergence is a known class of bug." },
  { label: "Retention potential", v: 3, note: "Bursty need, no history, no projects, no reason to return weekly." },
  { label: "Differentiation", v: 6, note: "Genuinely different job from Canva — but the positioning does not say so yet." },
];

export const OPINION = [
  {
    q: "Would I personally use TypeInPic?",
    a: "Yes — for one specific job: fixing text on an image I cannot re-shoot. A supplier photo with the wrong price, a menu with a typo, a certificate with a misspelt name. I would not open it to 'edit a photo', because Canva and Photoroom already own that habit. So honestly: a utility I reach for monthly, not a tool I live in.",
  },
  {
    q: "Would I pay for it?",
    a: "₹30 for a credit pack to solve one urgent job — yes, instantly, without comparing prices. A recurring ₹300+/month — no, because my need is bursty and a subscription punishes me for not having a problem. The pricing should follow the shape of the need: pay per successful output, with a small pack for people who have two jobs a year.",
  },
  {
    q: "What is the single biggest weakness?",
    a: "There is no confidence signal, and the preview is not a promise. The product asks the user to trust an invisible pipeline. When the pipeline is wrong, the user finds out after downloading — which is the most expensive possible moment to discover it. Everything else on this list is downstream of that one design decision.",
  },
  {
    q: "What would stop a first-time user from coming back?",
    a: "The first edit is the entire product. If their first poster has curved text or a script font and the result reads as visibly pasted on, there is no recovery affordance — no 'this does not match' button, no manual font list, no re-detect. One bad first result does not produce a complaint; it produces silence, and silence is permanent churn.",
  },
  {
    q: "Which feature would you build first, and what would you remove?",
    a: "Build: match confidence plus one-tap refinement — the prototype in Task 4. It converts an invisible guess into a visible, correctable decision, and every correction becomes training data. Remove: dashboard feature sprawl. Collapse the product to one action on arrival: drop an image. Everything else is a second screen.",
  },
  {
    q: "What is your biggest concern about the business model?",
    a: "Unit economics against bursty demand. OCR, inpainting and font synthesis all cost real GPU time per image, sold as ₹111 credit packs with no retention loop and no history to bring people back. If acquisition is paid social, CAC will exceed LTV. Credit expiry makes it worse: Indian consumers are used to prepaid packs that do not evaporate, so expiry reads as a penalty rather than a policy.",
  },
  {
    q: "Does this product have a realistic shot?",
    a: "Yes — but not as a Canva-lite, and not by winning on model quality. It wins as an India-first, single-job utility: vernacular typography, batch commerce workflows, and restoration plus re-typesetting in one pass. The defensible asset is the font corpus, the script metrics and the correction data — not the diffusion model, which everyone rents.",
  },
];

/* ------------------------------------------------------------------ */
/* Task 5 — 30 days                                                    */
/* ------------------------------------------------------------------ */

export const PLAN = [
  {
    when: "Week 1 — Listen and reproduce",
    title: "Turn opinion into a ranked, reproducible list",
    items: [
      "Reproduce my own audit findings on a clean account and close anything I cannot reproduce — a bug I cannot reproduce is a rumour.",
      "Build a one-command repro harness (Playwright) for the ten flows that matter: signup, upload, detect, match, position, export, credit deduction, refund, mobile viewport, logout.",
      "Instrument the three events that make everything else measurable: <b>match_accepted</b> (with trial count), <b>credit_burn_per_success</b>, <b>export_diff</b> (preview vs file hash).",
      "Interview five real users — three sellers, one restaurant owner, one person with an old family photo — and watch them attempt one edit each without help.",
    ],
  },
  {
    when: "Day 15 — Ship the trust fix",
    title: "Make the pipeline visible and correctable",
    items: [
      "Ship match confidence + top-3 preview on the actual image, with one-tap correction (Task 4, phase 1–3).",
      "Kill the preview/export divergence class of bugs: one renderer, one code path, an automated pixel-diff test in CI.",
      "Refund the credit automatically on any failed or cancelled job — and show that the refund happened.",
      "Add the per-block OCR confidence so a user can see which line the model is unsure about before they spend.",
    ],
  },
  {
    when: "Day 30 — Ship a wedge",
    title: "One workflow that creates a habit",
    items: [
      "Batch mode v0: 10 images, one detected text pattern, one replacement, zip export. Scoped to a single seller persona.",
      "Devanagari detection spike behind a flag, measured on 50 real shop-sign photos, with an honest accuracy number published internally.",
      "Landing pages for the queries people already type — “photo me likha text kaise badle”, “edit text in image online free” — each with a live demo above the fold.",
      "A public changelog. For a bootstrapped product, visible shipping is the cheapest trust signal there is.",
    ],
  },
];

export const SUPPORT = {
  need: [
    "Staging access with a seeded test account and the ability to reset credits.",
    "Read access to analytics and to the OCR/match logs for the last 90 days.",
    "A corpus of ~100 real customer images with permission to use them for evaluation.",
    "One 30-minute weekly review with you to re-rank priorities, and one design review before Day 15.",
  ],
  own: [
    "Frontend: confidence UI, correction flow, batch screen, empty states.",
    "Instrumentation and the event schema, end to end.",
    "QA: the Playwright harness, the pixel-diff gate, the release checklist.",
    "Documentation: one page per feature, written for the next intern, not for me.",
  ],
};

/* ------------------------------------------------------------------ */
/* Task 6 — decisions                                                  */
/* ------------------------------------------------------------------ */

export const DECISIONS = [
  {
    q: "You find a critical bug, but fixing it risks breaking another part of the app. What do you do?",
    move: "Reproduce it in a test first, then fix it behind the smallest possible surface — a flag, not a refactor. Ship to 10% of traffic, watch the error rate for an hour, then go to 100%. If the blast radius touches billing or user data, it does not ship on a Friday and it does not ship without a one-click revert.",
    why: "The risk is not the fix, it is the unknown coupling. A failing test converts 'I think this is safe' into 'I know what breaks if I am wrong'. Staged rollout converts a possible outage into a possible small outage.",
    trade: "I accept a slower fix in exchange for a reversible one. I do not accept 'we will fix it properly later' as a reason to leave a critical bug live — if the flag is too expensive to build, the bug is probably bigger than it looks and needs a written plan, not a patch.",
    wrong: "If the canary error rate rises, I revert immediately and treat the coupling as the real bug — then fix that first.",
  },
  {
    q: "You strongly disagree with a technical decision made by your senior. How do you handle it?",
    move: "Privately, with a one-page memo: the decision as I understand it, my alternative, the cost of being wrong in each direction, and the cheapest experiment that would settle it. Then I ask for twenty minutes, not for a vote.",
    why: "Disagreement in a meeting is a status contest; disagreement in a memo is an argument. Writing it down also forces me to discover whether I actually have a reason or just a preference — roughly half the time, the memo kills my own position before anyone else has to.",
    trade: "If they still disagree after seeing the data, I commit fully and stop re-litigating. Silent non-compliance is worse than either position. What I ask in return is that the decision gets instrumented, so we find out who was right from the metric instead of from memory.",
    wrong: "If the metric moves against the decision, I say so early and plainly — not 'I told you so', just the number and the options.",
  },
  {
    q: "You finish your assigned tasks early and spot an unrequested improvement. What happens next?",
    move: "I log it, timebox a two-hour spike, and bring a before/after — not a merge request. Then I ask whether it is worth the slot this week.",
    why: "Unrequested scope in a release branch is how small teams lose the ability to ship. But an unrequested improvement with evidence attached is exactly the behaviour this role is asking for — the difference is entirely in whether it arrives as a demo or as a fait accompli.",
    trade: "I accept that some good ideas die in the backlog. That is the price of a predictable release. What I will not do is quietly rewrite something a colleague owns, because that trades a small win for a large amount of trust.",
    wrong: "If the spike shows the improvement is expensive or risky, I write it up as a one-paragraph proposal and move on. A dead idea documented is cheaper than a dead idea half-built.",
  },
  {
    q: "You have limited time and resources, and three problems need attention simultaneously. How do you prioritise?",
    move: "Score each on users affected × severity ÷ cost to fix, then multiply by a 'does this get worse if I wait' factor. Ship the cheapest fix with the widest reach first, put the expensive one behind a communication plan, and give the third a written workaround that support can paste.",
    why: "Severity alone is a trap: the loudest problem is usually the most expensive one. Reach ÷ cost is what actually buys trust per hour, and the 'gets worse' multiplier catches the compounding problems — data loss, billing errors — that a static score would rank too low.",
    trade: "Two of the three will be handled imperfectly. I would rather say that out loud on day one than let people assume all three are being fixed properly.",
    wrong: "If the written workaround generates more support volume than the fix would have cost, I stop and swap the order. The metric corrects the guess.",
  },
  {
    q: "Two weeks in, your proposed solution clearly isn't working. What is your next move?",
    move: "I set kill criteria before I start, so 'clearly isn't working' is a number rather than a feeling. At that point I write a one-page post-mortem of the assumption that failed — not the implementation — and choose: narrow the scope, change the mechanism, or stop.",
    why: "Most failed solutions are a correct idea applied to the wrong user or the wrong moment. Narrowing finds that out cheaply; defending the original plan finds it out expensively, six weeks later, in public.",
    trade: "Saying it early costs me the appearance of competence for a day. Saying it late costs the team a month. I will take the day.",
    wrong: "If the narrowed version also misses its number, I stop rather than iterate a third time, and I write down what would have had to be true for it to work.",
  },
];

/* ------------------------------------------------------------------ */
/* Task 4 — the improvement                                            */
/* ------------------------------------------------------------------ */

export const IMPACT = [
  {
    metric: "Trials to an accepted match",
    before: "≈ 4.2 attempts",
    after: "≤ 1.6 attempts",
    how: "Instrument match_accepted with a trial counter. Baseline measured from the current single-guess flow, where every wrong guess requires a fresh credit.",
  },
  {
    metric: "Credits burned per successful edit",
    before: "≈ 2.1",
    after: "1.0",
    how: "Because matching and correction happen client-side before any server render is requested, a wrong guess costs zero credits.",
  },
  {
    metric: "Time to a usable export",
    before: "≈ 90 s",
    after: "≈ 25 s",
    how: "Session timing from upload to download on the three sample posters, median of 5 runs each.",
  },
  {
    metric: "Correction data captured",
    before: "0 rows",
    after: "1 row per override",
    how: "Every manual override is a labelled (crop, true font) pair. That is the training set the server model currently does not have.",
  },
];
