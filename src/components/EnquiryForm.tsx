"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, MessageCircle, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactPhone } from "@/lib/site-data";

/* One enquiry form for the whole site. The site has no backend, so a submitted
   enquiry is handed to the GAK desk on WhatsApp with every detail pre-filled —
   the lead always reaches a person. */

const INTERESTS = ["Green Space Marvel, Puppalaguda", "Apartments & flats", "Villas", "Plots & land", "Commercial space", "Investment advisory"];
const REQUESTS = ["Brochure & floor plans", "Site visit", "Price & offers", "Call back"];
const BUDGETS = ["Under ₹1 Cr", "₹1 – 2 Cr", "₹2 – 5 Cr", "₹5 Cr +"];
const GOALS = ["A first or next home", "Rental or monthly income", "Long-term capital growth"];
const CONTACT_BY = ["Call", "WhatsApp", "Email"];

type Fields = { name: string; phone: string; email: string; interest: string; request: string; budget: string; goal: string; contactBy: string; message: string };

const cleanPhone = (v: string) => v.replace(/[\s()-]/g, "");
const validPhone = (v: string) => /^(\+?91)?[6-9]\d{9}$/.test(cleanPhone(v));

function Chips({ name, options, value, onChange }: { name: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="enq-chips" role="radiogroup" aria-label={name}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} className={value === o ? "is-on" : ""} onClick={() => onChange(value === o ? "" : o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function EnquiryForm({
  variant = "full",
  cta = "Send enquiry",
  defaults = {},
}: {
  variant?: "full" | "compact" | "side";
  cta?: string;
  defaults?: Partial<Pick<Fields, "interest" | "request">>;
}) {
  const [f, setF] = useState<Fields>({ name: "", phone: "", email: "", interest: defaults.interest ?? "", request: defaults.request ?? "", budget: "", goal: "", contactBy: "WhatsApp", message: "" });
  const [phoneError, setPhoneError] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const set = (k: keyof Fields) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  const whatsappText = () =>
    [
      "Hello GAK Properties, I'd like to enquire.",
      `Name: ${f.name}`,
      `Phone: ${f.phone}`,
      f.email && `Email: ${f.email}`,
      f.interest && `Interested in: ${f.interest}`,
      f.request && `Looking for: ${f.request}`,
      f.budget && `Budget: ${f.budget}`,
      f.goal && `Goal: ${f.goal}`,
      f.contactBy && `Preferred contact: ${f.contactBy}`,
      f.message && `Message: ${f.message}`,
    ]
      .filter(Boolean)
      .join("\n");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!validPhone(f.phone)) {
      setPhoneError("Enter a valid 10-digit Indian mobile number");
      return;
    }
    setPhoneError("");
    const url = `https://wa.me/${contactPhone.whatsapp}?text=${encodeURIComponent(whatsappText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setSent(url);
  };

  if (sent) {
    return (
      <motion.div className={`enq-card enq-card--${variant} enq-done`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <CheckCircle2 className="enq-done-icon" />
        <h3>Thank you, {f.name.split(" ")[0] || "there"}.</h3>
        <p>Your enquiry has opened in WhatsApp with every detail filled in — press send and our desk will reply shortly{f.request ? ` with your ${f.request.toLowerCase()}` : ""}.</p>
        <div className="enq-done-actions">
          <Button asChild size="lg" className="h-12 rounded-none px-6 text-xs uppercase tracking-widest">
            <a href={sent} target="_blank" rel="noreferrer noopener"><MessageCircle /> Open WhatsApp again</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 rounded-none px-6 text-xs uppercase tracking-widest">
            <a href={`tel:${contactPhone.tel}`}><Phone /> Call {contactPhone.display}</a>
          </Button>
        </div>
        <button type="button" className="enq-reset" onClick={() => setSent(null)}>Edit my details</button>
      </motion.div>
    );
  }

  if (variant === "side") {
    return (
      <div className="enq-card enq-card--side">
        <form className="enq-stack" onSubmit={submit}>
          <label><span>Your name *</span><input required name="name" autoComplete="name" placeholder="Full name" value={f.name} onChange={(e) => set("name")(e.target.value)} /></label>
          <label className={phoneError ? "has-error" : ""}>
            <span>Mobile *</span>
            <input required name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.phone} onChange={(e) => { set("phone")(e.target.value); setPhoneError(""); }} aria-invalid={Boolean(phoneError)} />
            {phoneError ? <em className="enq-error">{phoneError}</em> : null}
          </label>
          <label><span>Email</span><input name="email" type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={(e) => set("email")(e.target.value)} /></label>
          <div className="enq-field">
            <span>I'd like</span>
            <Chips name="Request" options={REQUESTS} value={f.request} onChange={set("request")} />
          </div>
          <Button size="lg" className="h-12 w-full rounded-none text-xs uppercase tracking-widest" type="submit">{cta} <Send /></Button>
          <p className="enq-side-note">Opens WhatsApp pre-filled for our desk.</p>
        </form>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className="enq-card enq-card--compact">
        <form className="enq-row" onSubmit={submit}>
          <label><span>Name</span><input required name="name" autoComplete="name" placeholder="Your name" value={f.name} onChange={(e) => set("name")(e.target.value)} /></label>
          <label className={phoneError ? "has-error" : ""}><span>Contact number</span><input required name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.phone} onChange={(e) => { set("phone")(e.target.value); setPhoneError(""); }} /></label>
          <label><span>Email</span><input name="email" type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={(e) => set("email")(e.target.value)} /></label>
          <label>
            <span>What is the goal?</span>
            <select name="goal" value={f.goal} onChange={(e) => set("goal")(e.target.value)}>
              <option value="">Select one</option>
              {GOALS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <Button size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest" type="submit">{cta} <Send /></Button>
        </form>
        <AnimatePresence>{phoneError ? <motion.p className="enq-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{phoneError}</motion.p> : null}</AnimatePresence>
        <p className="enq-direct">
          Prefer to talk now? <a href={`tel:${contactPhone.tel}`}>{contactPhone.display}</a> or{" "}
          <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener">WhatsApp the desk</a>.
        </p>
      </div>
    );
  }

  return (
    <div className="enq-card enq-card--full">
      <form className="enq-grid" onSubmit={submit}>
        <label><span>Full name *</span><input required name="name" autoComplete="name" placeholder="Your name" value={f.name} onChange={(e) => set("name")(e.target.value)} /></label>
        <label className={phoneError ? "has-error" : ""}>
          <span>Mobile number *</span>
          <input required name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.phone} onChange={(e) => { set("phone")(e.target.value); setPhoneError(""); }} aria-invalid={Boolean(phoneError)} />
          {phoneError ? <em className="enq-error">{phoneError}</em> : null}
        </label>
        <label><span>Email</span><input name="email" type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={(e) => set("email")(e.target.value)} /></label>
        <label>
          <span>Interested in</span>
          <select name="interest" value={f.interest} onChange={(e) => set("interest")(e.target.value)}>
            <option value="">Select a property type</option>
            {INTERESTS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>

        <div className="enq-field enq-span">
          <span>I'd like</span>
          <Chips name="Request" options={REQUESTS} value={f.request} onChange={set("request")} />
        </div>
        <div className="enq-field enq-span">
          <span>Budget</span>
          <Chips name="Budget" options={BUDGETS} value={f.budget} onChange={set("budget")} />
        </div>
        <label>
          <span>What is the goal?</span>
          <select name="goal" value={f.goal} onChange={(e) => set("goal")(e.target.value)}>
            <option value="">Select one</option>
            {GOALS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <div className="enq-field">
          <span>Reach me by</span>
          <Chips name="Preferred contact" options={CONTACT_BY} value={f.contactBy} onChange={set("contactBy")} />
        </div>
        <label className="enq-span"><span>Message</span><textarea name="message" rows={3} placeholder="Preferred location, configuration, timeline…" value={f.message} onChange={(e) => set("message")(e.target.value)} /></label>

        <div className="enq-submit enq-span">
          <Button size="lg" className="h-13 rounded-none px-8 text-xs uppercase tracking-widest" type="submit">{cta} <Send /></Button>
          <p>Your enquiry opens in WhatsApp, pre-filled for our desk. Prefer a call? <a href={`tel:${contactPhone.tel}`}>{contactPhone.display}</a></p>
        </div>
      </form>
    </div>
  );
}
