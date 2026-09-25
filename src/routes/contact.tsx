import { createFileRoute } from "@tanstack/react-router";
import { Clock3, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell, Reveal } from "@/components/site-ui";
import { EnquiryForm } from "@/components/EnquiryForm";
import { contactPhone, office } from "@/lib/site-data";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — GAK Properties, Financial District, Hyderabad" },
      { name: "description", content: `Talk to the GAK Properties desk — ${office.short}. Call ${contactPhone.display} or WhatsApp us.` },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <PageShell
      eyebrow="Begin a conversation"
      title={<>Let's find your <em>next address.</em></>}
      intro="Tell us what you're looking for — a home, a rental yield or long-term growth — and our advisors will come back with verified options, pricing and a site-visit plan."
    >
      <section className="section-pad contact-page">
        <div className="contact-layout">
          <Reveal className="contact-office theme-dark">
            <p className="eyebrow">Visit our office</p>
            <h2>GAK Properties</h2>
            <address>
              <MapPin />
              <span>
                {office.lines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </span>
            </address>
            <div className="contact-quick">
              <a href={`tel:${contactPhone.tel}`} className="contact-quick-item">
                <Phone />
                <span><small>Call the desk</small>{contactPhone.display}</span>
              </a>
              <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener" className="contact-quick-item">
                <MessageCircle />
                <span><small>WhatsApp</small>Chat with an advisor</span>
              </a>
              <div className="contact-quick-item">
                <Clock3 />
                <span><small>Site visits</small>By appointment</span>
              </div>
            </div>
            <Button asChild size="lg" className="h-12 w-full rounded-none text-xs uppercase tracking-widest">
              <a href={office.directions} target="_blank" rel="noreferrer noopener">Get directions <Navigation /></a>
            </Button>
          </Reveal>

          <Reveal delay={0.1} className="contact-form-col">
            <p className="eyebrow">Send an enquiry</p>
            <h2 className="contact-form-title">Tell us what you need.</h2>
            <EnquiryForm />
          </Reveal>
        </div>
      </section>

      <section className="contact-map" aria-label="GAK Properties office location">
        <iframe
          title="Map — GAK Properties, Aparna Green Apartments, Nanakramguda"
          src={office.mapEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="contact-map-card">
          <MapPin />
          <div>
            <strong>GAK Properties</strong>
            <span>{office.short}</span>
            <a href={office.directions} target="_blank" rel="noreferrer noopener">Open in Google Maps →</a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
