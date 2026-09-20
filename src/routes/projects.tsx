import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PageShell } from "@/components/site-ui";
import { projects, type Project } from "@/lib/site-data";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Property Experience — GAK Properties" }] }),
  component: Projects,
});

function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <PageShell
      eyebrow="Our projects"
      title={<>Landmark projects, <em>prime locations.</em></>}
      intro="A curated selection of residential and commercial developments across Hyderabad's most sought-after, high-growth corridors."
    >
      <section className="section-pad projects-section projects-section--page">
        <div className="project-grid">
          {projects.map((project, index) => (
            <motion.article
              className="project-card"
              key={project.name}
              whileHover="hover"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              onClick={() => setSelected(project)}
            >
              <motion.img variants={{ hover: { scale: 1.05 } }} transition={{ duration: 0.7 }} src={project.image} alt={`${project.name} in ${project.location}`} width={1408} height={1008} loading="lazy" />
              <div className="project-overlay" />
              <span className="project-count">0{index + 1}</span>
              <div className="project-meta">
                <div>
                  <small>{project.category}</small>
                  <h3>{project.name}</h3>
                  <p>{project.location}</p>
                </div>
                <Button size="icon" aria-label={`View ${project.name}`}><ArrowRight /></Button>
              </div>
            </motion.article>
          ))}
        </div>
        <p className="disclaimer">Project availability, pricing, specifications, approvals and developer relationships should be independently verified for each property before publication or transaction.</p>
      </section>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="project-dialog max-h-[92vh] max-w-4xl overflow-y-auto border-primary/30 p-0">
          {selected ? (
            <>
              <div className="dialog-image">
                <img src={selected.image} alt={selected.name} width={1408} height={1008} />
                <div className="floorplan"><i /><i /><i /><i /></div>
              </div>
              <div className="dialog-copy">
                <p className="eyebrow">{selected.category} · {selected.tag}</p>
                <DialogTitle className="font-display text-4xl">{selected.name}</DialogTitle>
                <DialogDescription>{selected.location}</DialogDescription>
                <p>{selected.copy}</p>
                <div className="dialog-specs">{selected.specs.map((spec) => <span key={spec}>{spec}</span>)}</div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
