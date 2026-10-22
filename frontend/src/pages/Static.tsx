import React from "react";
import { Link } from "react-router-dom";
import { TOOLS } from "../tools/index";

const EMAIL = "hello@thequicktoolz.com";

const Doc: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-10 sm:pt-14 pb-20">
    <div className="mb-8">
      <h1 className="text-3xl sm:text-5xl font-light text-stone-100 tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-haze">{subtitle}</p>}
    </div>
    <div className="glass prose-doc p-6 sm:p-10 !rounded-3xl border-white/10 shadow-2xl leading-relaxed text-stone-300 space-y-6">
      {children}
    </div>
  </div>
);

export const About = () => (
  <Doc title="About The Quick Toolz" subtitle="Crafted with care for speed, security, and developer joy.">
    <p className="text-base sm:text-lg text-stone-200">
      The Quick Toolz is an open suite of {TOOLS.length}+ handcrafted digital utilities engineered specifically for creators, engineers, designers, students, and digital workers. We streamline repetitive daily workflows by eliminating unnecessary software downloads, registration barriers, and subscription paywalls.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">Our Mission & Principles</h2>
    <p>
      Everyday tasks—such as converting image formats, compressing camera photos, merging multiple PDF contracts, generating branded QR codes, or checking real-time exchange rates—should take seconds, not require signing up for a monthly trial or surrendering personal information.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">Privacy-by-Design Architecture</h2>
    <p>
      Whenever technically feasible, our utilities run <strong>100% client-side</strong> directly within your browser runtime using modern WebAssembly, Canvas GPU rasterization, and local JavaScript workers. Your sensitive invoices, tax PDFs, family photographs, and developer secrets never leave your device.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">Transparency on External Services</h2>
    <p>
      For tools that inherently require real-world network data (such as live international currency rates, multi-city meteorology, English lexical definitions, and state-of-the-art AI summaries), queries are routed through encrypted server-side proxies without recording persistent personal identifying files.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">Contact & Editorial Standards</h2>
    <p>
      We actively maintain, test, and expand this suite based on user recommendations. Have suggestions for an everyday tool we should add? Please reach out via our{" "}
      <Link to="/contact" className="text-ember underline font-medium hover:brightness-110">
        Contact Page
      </Link>{" "}
      or email us directly at <a href={`mailto:${EMAIL}`} className="text-ember underline">{EMAIL}</a>.
    </p>
  </Doc>
);

export const Privacy = () => (
  <Doc title="Privacy Policy" subtitle="Last updated: October 2026 • Compliant with GDPR, CCPA, and Google AdSense Guidelines">
    <p>
      At The Quick Toolz (<a href="https://thequicktoolz.com" className="text-ember underline">thequicktoolz.com</a>), accessible from our website and web applications, privacy is one of our core architectural priorities. This Privacy Policy outlines the types of information we handle, how it is managed, and your rights as a visitor.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">1. In-Browser Client Utilities (Zero Uploads)</h2>
    <p>
      Most of our utilities—including the Image Compressor, Image Resizer, Format Converter, SVG to PNG Converter, PDF Merge, PDF Split, Image to PDF, JSON Formatter, Base64 Encoder/Decoder, Hash Generator, and all Calculators—run entirely client-side inside your browser sandbox. <strong>Your uploaded files, images, documents, and input text are never sent to our servers or stored in any remote database.</strong>
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">2. Server-Assisted Utilities</h2>
    <p>
      A small subset of live utilities require remote data:
    </p>
    <ul className="list-disc pl-5 space-y-1.5 text-stone-300">
      <li><strong>Currency Converter:</strong> Queries European Central Bank exchange rates via Frankfurter.</li>
      <li><strong>Live Weather:</strong> Queries geocoding coordinates and meteorological readings via Open-Meteo.</li>
      <li><strong>English Dictionary:</strong> Queries public lexicographical definitions.</li>
      <li><strong>AI Summarizer, Paraphraser & Grammar Checker:</strong> Sends input text through an encrypted server API to Google Gemini or fallback AI models. We advise never submitting passwords, PINs, or confidential personal identification numbers into AI prompts.</li>
    </ul>

    <h2 className="text-xl font-medium text-stone-100 mt-6">3. Google AdSense & DoubleClick DART Cookies</h2>
    <p>
      The Quick Toolz may display advertisements provided by Google AdSense and third-party advertising vendors to support our free utilities.
    </p>
    <ul className="list-disc pl-5 space-y-1.5 text-stone-300">
      <li>Google, as a third-party vendor, uses cookies to serve advertisements on our website.</li>
      <li>Google&apos;s use of the <strong>DART cookie</strong> enables it to serve ads to our users based on their visits to our site and other sites on the Internet.</li>
      <li>Users may opt out of the use of the DART cookie by visiting the <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-ember underline">Google Ad and Content Network Privacy Policy</a>.</li>
      <li>You may also opt out of personalized advertising by visiting <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-ember underline">AboutAds.info</a>.</li>
    </ul>

    <h2 className="text-xl font-medium text-stone-100 mt-6">4. Cookies, Web Beacons & Local Storage</h2>
    <p>
      We use standard HTML5 Local Storage strictly on your device to remember user preferences, such as your favorite bookmarked tools and recent utility history. This data remains on your physical hardware and can be cleared at any time in your browser settings.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">5. CCPA Privacy Rights (Do Not Sell My Personal Information)</h2>
    <p>
      Under the California Consumer Privacy Act (CCPA), California consumers have the right to request disclosure of personal data categories collected, request deletion of collected personal data, and demand that a business does not sell their personal data. <strong>The Quick Toolz does not sell user personal data.</strong>
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">6. GDPR Data Protection Rights</h2>
    <p>
      Every user from the European Economic Area (EEA) is entitled to: the right of access, rectification, erasure, restriction of processing, data portability, and the right to object to processing. To exercise any of these statutory rights, please contact us at <a href={`mailto:${EMAIL}`} className="text-ember underline">{EMAIL}</a>.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">7. Contact Information</h2>
    <p>
      If you have questions or require additional details regarding our privacy practices, please contact us at <a href={`mailto:${EMAIL}`} className="text-ember underline">{EMAIL}</a>.
    </p>
  </Doc>
);

export const Terms = () => (
  <Doc title="Terms of Service" subtitle="Last updated: October 2026 • Agreement governing your use of The Quick Toolz">
    <h2 className="text-xl font-medium text-stone-100">1. Agreement to Terms</h2>
    <p>
      By accessing or using the website at <a href="https://thequicktoolz.com" className="text-ember underline">The Quick Toolz</a>, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">2. Permitted Use & Free License</h2>
    <p>
      Permission is granted to use all utilities and tools on The Quick Toolz for personal, academic, and commercial purposes free of charge. You may process, manipulate, compress, format, and download your files and documents without restrictions.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">3. User Content & Intellectual Property</h2>
    <p>
      You retain full ownership, title, and copyrights to any images, PDFs, source code, or text processed through our tools. You affirm and warrant that you hold the legal authority and rights to upload and modify any files you process.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">4. Prohibited Uses</h2>
    <p>
      You agree not to use the services for any unlawful purpose, including attempting to overwhelm, degrade, or bypass server rate limits, transmitting viruses or malicious code, or generating non-consensual exploitative content via AI utilities.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">5. Disclaimer of Warranties</h2>
    <p>
      The materials and utilities on The Quick Toolz are provided on an &apos;as is&apos; and &apos;as available&apos; basis. We make no warranties, expressed or implied, regarding commercial viability, fitness for a particular purpose, or accuracy of outputs.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">6. Limitation of Liability</h2>
    <p>
      In no event shall The Quick Toolz, its creators, or contributors be held liable for any damages (including, without limitation, damages for loss of data, lost profits, or business interruption) arising out of the use or inability to use the tools.
    </p>
  </Doc>
);

export const Disclaimer = () => (
  <Doc title="Disclaimer" subtitle="Important notices regarding calculation accuracy, health metrics, and AI utilities">
    <h2 className="text-xl font-medium text-stone-100">1. General Information Disclaimer</h2>
    <p>
      All tools, utilities, articles, and calculators provided on The Quick Toolz are intended for informational, educational, and workflow-assistance purposes only. While we endeavor to keep calculations and algorithms mathematically precise and current, we make no representations or warranties regarding complete accuracy or exhaustive coverage.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">2. Financial & Currency Conversions</h2>
    <p>
      Currency conversion rates are updated daily from open central banking feeds (Frankfurter / ECB). Exchange rates fluctuate rapidly; therefore, rates displayed on our site should not be used as the exclusive basis for high-volume foreign exchange trading, banking transactions, or formal legal agreements. Loan EMI calculations are estimates that do not account for individual bank fees, fluctuating margin rates, or tax adjustments.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">3. Health & Fitness Calculators (BMI / BMR / Water Intake)</h2>
    <p>
      Health-related calculators provide statistical estimates based on standard international formulas (such as the Mifflin-St Jeor equation). These figures are not medical diagnoses, nutritional prescriptions, or substitutes for professional healthcare advice. Always consult a qualified physician or licensed dietitian before initiating any weight-management program.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">4. Artificial Intelligence Utilities</h2>
    <p>
      Text generated by AI Summarizers, Paraphrasers, and Image generators may occasionally exhibit hallucinations, inaccuracies, or unexpected nuances. Users are advised to review and verify AI-generated copy before publishing or relying upon it in critical contexts.
    </p>
  </Doc>
);

export const CookiePolicy = () => (
  <Doc title="Cookie Policy" subtitle="How The Quick Toolz and third-party partners utilize cookies and storage technologies">
    <h2 className="text-xl font-medium text-stone-100">What Are Cookies?</h2>
    <p>
      Cookies are small text fragments sent to your web browser by a website you visit. They help the website remember information about your visit, making it easier to return and tailoring the site experience to your preferences.
    </p>

    <h2 className="text-xl font-medium text-stone-100 mt-6">Categories of Cookies We Use</h2>
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-semibold text-stone-200">1. Essential Local Storage</h3>
        <p className="text-sm text-stone-300 mt-1">
          Used to save your bookmarked tools, dark theme settings, and recently launched utilities across browser sessions. These files never leave your computer.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-semibold text-stone-200">2. Third-Party Advertising Cookies (Google AdSense)</h3>
        <p className="text-sm text-stone-300 mt-1">
          Google and certified third-party ad networks may place cookies on your device to serve relevant advertisements according to your browsing history and previous interactions.
        </p>
      </div>
    </div>

    <h2 className="text-xl font-medium text-stone-100 mt-6">Managing & Disabling Cookies</h2>
    <p>
      You can prevent the setting of cookies by adjusting the settings in your browser (e.g., Chrome, Safari, Firefox, Edge). Be aware that disabling cookies may affect certain local preferences, such as your saved tool bookmarks.
    </p>
  </Doc>
);

export const NotFound = () => (
  <div className="mx-auto max-w-xl px-4 py-24 text-center">
    <div className="glass p-8 sm:p-12 !rounded-3xl border-white/10 shadow-2xl">
      <div className="text-6xl mb-4 font-light text-ember">404</div>
      <h1 className="text-2xl sm:text-3xl font-light text-stone-100">Tool or Page Not Found</h1>
      <p className="mt-3 text-xs sm:text-sm text-haze max-w-sm mx-auto leading-relaxed">
        The tool or page you requested does not exist or may have been relocated.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn text-sm">
          Return Home
        </Link>
        <Link to="/tools" className="btn2 text-sm">
          Browse All {TOOLS.length} Tools
        </Link>
      </div>
    </div>
  </div>
);
