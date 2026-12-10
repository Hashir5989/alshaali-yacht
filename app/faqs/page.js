import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

const faqs = [
  ["Where can I find a good boat yard to build my new yacht?", "Visit https://alshaalimarine.com and choose the yacht builder for your new boat."],
  ["Is the Memorandum of Agreement the only important document associated with an existing yacht?", "The Bill of Sale and Protocol of Delivery and Acceptance are also critical documents."],
  ["How much can I expect to pay for insurance?", "Insurance costs vary by owner experience, equipment, sailing location, yacht value and usage."],
  ["Will my superyacht be covered by warranty?", "Materials and workmanship are generally guaranteed for a warranty period after delivery, subject to the vessel terms."],
  ["What is supplied onboard?", "Most superyachts have internet connections and generally supply linen, towels, toiletries and basic onboard items."],
];

export default function FaqsPage() {
  return (
    <PublicPageChrome>
      <section className="px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Frequently Asked Questions</p>
            <h1 className="mt-6 max-w-4xl text-6xl font-light leading-[0.94] sm:text-8xl">Clear answers.<br />Measured guidance.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 pb-20 lg:px-12 lg:pb-28">
        <div className="border-t border-[#202020]">
          {faqs.map(([question, answer], index) => (
            <PremiumReveal key={question} delay={(index % 3) * 0.05}>
              <details className="group border-b border-[#E5E5E5] py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-light">
                  {question}<span className="text-2xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-5 max-w-3xl text-sm leading-7 text-[#777777]">{answer}</p>
              </details>
            </PremiumReveal>
          ))}
        </div>
      </section>
    </PublicPageChrome>
  );
}
