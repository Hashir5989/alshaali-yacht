"use client";

import { useState } from "react";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function ContactPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", location: "", country: "", message: "", mailingList: false });
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, sourceUrl: "/contact" }) });
      const data = await res.json();
      setFeedback(res.ok ? "Thank you. Your enquiry has been received." : data.error || "Unable to submit.");
      if (res.ok) setForm({ firstName: "", lastName: "", email: "", phone: "", location: "", country: "", message: "", mailingList: false });
    } catch {
      setFeedback("Unable to submit.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicPageChrome dark>
      <section className="mx-auto max-w-[1440px] px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <PremiumReveal>
          <p className="text-[10px] uppercase tracking-[0.34em] text-white/55">Contact Al Shaali Marine</p>
          <h1 className="mt-6 max-w-5xl text-6xl font-light leading-[0.94] sm:text-8xl">Start a conversation.</h1>
        </PremiumReveal>
      </section>
      <section className="border-t border-white/10 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-[0.65fr_1.35fr]">
          <PremiumReveal>
            <p className="text-sm leading-8 text-white/65">Al Shaali Marine Factory, 0013, Al Rashidhiya, Ajman</p>
            <a className="mt-8 block text-sm underline" href="mailto:sales@alshaalimarine.com">sales@alshaalimarine.com</a>
            <a className="mt-4 block text-sm" href="https://wa.me/+971565268126">+971 6743 6443</a>
          </PremiumReveal>
          <PremiumReveal delay={0.08}>
            <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["firstName", "First Name"],
                ["lastName", "Last Name"],
                ["email", "Email"],
                ["phone", "Phone"],
                ["location", "Location"],
                ["country", "Country"],
              ].map(([key, label]) => (
                <input key={key} required={key === "firstName" || key === "email"} type={key === "email" ? "email" : "text"} placeholder={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="border border-white/15 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-white/45 focus:border-white" />
              ))}
              <textarea required rows={5} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="sm:col-span-2 border border-white/15 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-white/45 focus:border-white" />
              <label className="sm:col-span-2 flex items-center gap-2 text-xs text-white/65"><input type="checkbox" checked={form.mailingList} onChange={(e) => setForm({ ...form, mailingList: e.target.checked })} />I would like to be added to the mailing list</label>
              <button type="submit" disabled={busy} className="w-fit border border-white px-6 py-3 text-[11px] uppercase tracking-[0.22em] disabled:opacity-50">{busy ? "Submitting..." : "Submit enquiry"}</button>
              {feedback && <p className="sm:col-span-2 text-xs text-white/70">{feedback}</p>}
            </form>
          </PremiumReveal>
        </div>
      </section>
    </PublicPageChrome>
  );
}
