import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicLayout } from "@/layouts/PublicLayout";
import { ArchitectureDiagram } from "@/components/integration/ArchitectureDiagram";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How GovConnect Works — Interoperability Explained" },
      {
        name: "description",
        content:
          "From citizen login to audit record: how GovConnect routes a request through consent validation, the API gateway, department APIs and data transformation.",
      },
      { property: "og:title", content: "How GovConnect Works" },
      {
        property: "og:description",
        content: "The full citizen journey across the interoperability layer, step by step.",
      },
    ],
  }),
  component: HowItWorks,
});

const JOURNEY = [
  ["Citizen Login", "One identity issued by the platform, accepted by every connected department."],
  ["Unified Profile", "Attributes already verified by a department are listed with their source."],
  ["Select Service", "The service declares exactly which information it needs."],
  ["Verified Data Detected", "The hub matches required fields against already-verified attributes."],
  ["Consent Request", "The owning department is asked only after the citizen is asked."],
  ["Citizen Grants Consent", "Scoped, time-bound and revocable at any moment."],
  ["API Gateway", "Authentication, authorisation and consent validation before routing."],
  ["Department API", "The existing departmental system responds in its own native format."],
  ["Data Transformation", "Field mappings convert the response into the common data model."],
  ["Workflow Engine", "The next verification step is triggered automatically."],
  ["Officer Review", "A human decision, with every verification already attached."],
  ["Notification & Tracking", "The citizen sees the stage change in real time."],
  ["Audit Record", "Who asked for what, for which purpose, and what was returned."],
];

function HowItWorks() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">How It Works</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            GovConnect is a layer, not a replacement. Departments keep their databases and
            applications; the hub standardises how they are reached.
          </p>
        </header>

        <ArchitectureDiagram />

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">The request journey</h2>
          <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {JOURNEY.map(([title, text], i) => (
              <li key={title}>
                <Card className="h-full">
                  <CardContent className="space-y-1.5">
                    <span className="font-mono text-xs text-accent">
                      STEP {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/demo">Run the live demo</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin/hub">Open Interoperability Hub</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
