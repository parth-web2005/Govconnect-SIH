import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PublicLayout } from "@/layouts/PublicLayout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — GovConnect" },
      {
        name: "description",
        content:
          "Frequently asked questions about consent, data sharing and application tracking, plus support and problem reporting for GovConnect.",
      },
      { property: "og:title", content: "Help & Support — GovConnect" },
      {
        property: "og:description",
        content: "FAQs, contact support and report a problem with a service or integration.",
      },
    ],
  }),
  component: Help,
});

const FAQS: [string, string][] = [
  [
    "Does GovConnect replace department websites?",
    "No. Departments keep their existing systems. GovConnect connects them through standardised APIs so data verified in one place can be reused elsewhere with consent.",
  ],
  [
    "Who can see my data?",
    "Only a department you have explicitly granted consent to, only the fields listed in that consent request, and only for the stated purpose. Consent can be revoked at any time from the Consent Center.",
  ],
  [
    "What is data minimisation?",
    "Where a service only needs an answer, the hub shares the answer instead of the underlying record — for example 'income below threshold: yes' rather than your exact income.",
  ],
  [
    "Why does an application show several departments?",
    "Cross-department workflows split verification between the departments that own each fact. The tracking timeline shows which department holds your file at any moment.",
  ],
  [
    "What happens if a department system is down?",
    "The request is queued and retried automatically. You are notified and nothing has to be re-submitted.",
  ],
  [
    "How is citizen data secured and verified?",
    "Sarvjan Saathi adheres to National e-Governance Standards. All document credentials and passwords utilize salted SHA-256 cryptographic hashing with immutable audit logging and explicit consent governance.",
  ],
];

function Help() {
  const [sentTicket, setSentTicket] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const tkt = `TKT-GOV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    setTimeout(() => {
      setSentTicket(tkt);
      setIsSubmitting(false);
      toast.success(`Support request registered. Ticket #${tkt} created.`);
      setEmail("");
      setMessage("");
    }, 400);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight font-serif">Help & Support</h1>
          <p className="text-sm text-muted-foreground">
            Frequently asked questions about consent, tracking, cryptographic verification, and citizen grievances.
          </p>
        </header>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Frequently asked questions</h2>
          <Accordion type="single" collapsible className="rounded-lg border bg-card px-4">
            {FAQS.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left text-sm font-medium">{q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-serif">Contact Citizen Support Desk</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-3" onSubmit={handleSubmit}>
                <div>
                  <Label htmlFor="help-email">Registered Email / Mobile</Label>
                  <Input
                    id="help-email"
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="citizen@gov.in or +91 90000 10492"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="help-msg">Describe your enquiry or issue</Label>
                  <Textarea
                    id="help-msg"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details regarding the department, application number or certificate..."
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" disabled={isSubmitting} className="font-semibold">
                  {isSubmitting ? "Registering Ticket..." : "Submit Support Request"}
                </Button>
                {sentTicket && (
                  <div role="status" className="rounded-md border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/30 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                    <span className="font-bold">Ticket #{sentTicket} registered.</span> Department public grievance officer will review and respond within 2 working days.
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-serif">Department Messaging & Grievance Portal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                Have an ongoing application or need official correspondence with a state department? Use the unified citizen messaging system to send direct inquiries with verified file attachments:
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                <li>• Attach PDF proofs with automatic SHA-256 cryptographic verification.</li>
                <li>• Real-time ticket status updates and official officer responses.</li>
                <li>• Multi-department routing across Higher Education, Revenue, Health, and Transport.</li>
              </ul>
              <div className="pt-2">
                <Button asChild className="w-full">
                  <a href="/citizen/messages">Open Citizen Messaging Portal</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
