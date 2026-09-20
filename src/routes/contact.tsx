import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site-ui";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — GAK Properties" }] }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <PageShell
      eyebrow="Begin a conversation"
      title={<>What will we <em>build together?</em></>}
      intro="Whether you are exploring a residential property or evaluating a real-estate opportunity, tell us where you are in the journey."
    >
      <section className="section-pad contact-section contact-section--page">
        <div className="contact-inner">
          <div className="contact-copy">
            <p className="eyebrow">Reach us</p>
            <h2 className="section-title">Let’s talk<br />property.</h2>
            <p className="body-large">Share your requirement and our team will respond with the right questions — grounded in clarity and strategic guidance.</p>
            <div className="contact-address">
              <span>Hyderabad · Telangana · India</span>
              <span>Strategic Wealth Advisory Firm</span>
              <span className="contact-tagline">With You Always, All Ways!</span>
            </div>
          </div>
          <form className="quote-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label><span>Name</span><input required name="name" placeholder="Your name" /></label>
            <label>
              <span>Interest</span>
              <select name="type" defaultValue="">
                <option value="" disabled>Select one</option>
                <option>Apartment / Flat</option>
                <option>Villa</option>
                <option>Plot / Property</option>
                <option>Real-estate investing</option>
                <option>Wealth advisory</option>
              </select>
            </label>
            <label>
              <span>Location</span>
              <select name="area" defaultValue="">
                <option value="" disabled>Preferred area</option>
                <option>Kokapet</option>
                <option>Bachupally</option>
                <option>Other Hyderabad</option>
                <option>Undecided</option>
              </select>
            </label>
            <label className="md:col-span-2"><span>Message</span><textarea required name="message" placeholder="Your requirement, budget range, timeline…" rows={4} /></label>
            <Button size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest md:col-span-2" type="submit">
              {sent ? <><Check /> Enquiry received</> : <>Send enquiry <Send /></>}
            </Button>
          </form>
        </div>

        <div className="map-block map-block--page">
          <div className="map-grid" />
          <div className="map-river" />
          <span className="map-pin"><i /><Building2 /></span>
          <div className="map-label">GAK Properties<br /><small>Hyderabad, Telangana</small></div>
        </div>
      </section>
    </PageShell>
  );
}
