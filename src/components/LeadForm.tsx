"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactPhone } from "@/lib/site-data";

export function LeadForm({ cta = "Get free consultation", interest }: { cta?: string; interest?: string }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="lead-form-wrap">
      <form className="lead-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
        {interest ? <input type="hidden" name="interest" value={interest} /> : null}
        <label><span>Name</span><input required name="name" placeholder="Your name" /></label>
        <label><span>Contact number</span><input required name="phone" type="tel" placeholder="+91" /></label>
        <label><span>Email</span><input required name="email" type="email" placeholder="you@email.com" /></label>
        <label>
          <span>What is the goal?</span>
          <select name="goal" defaultValue="">
            <option value="" disabled>Select one</option>
            <option>A first or next home</option>
            <option>Rental or monthly income</option>
            <option>Long-term capital growth</option>
          </select>
        </label>
        <Button size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest" type="submit">
          {sent ? <><Check /> Received</> : <>{cta} <Send /></>}
        </Button>
      </form>
      <p className="lead-form-direct">
        Prefer to talk now? <a href={`tel:${contactPhone.tel}`}>{contactPhone.display}</a> or{" "}
        <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener">WhatsApp the desk</a>.
      </p>
    </div>
  );
}
