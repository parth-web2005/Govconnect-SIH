import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoBadge } from "@/components/common/DemoBadge";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the GovConnect Prototype — SIH26129" },
      {
        name: "description",
        content:
          "Problem statement, scope, technology stack and honest limitations of the GovConnect interoperability prototype built for Smart India Hackathon SIH26129.",
      },
      { property: "og:title", content: "About GovConnect — SIH26129" },
      {
        property: "og:description",
        content: "Scope, architecture and limitations of the GovConnect interoperability prototype.",
      },
    ],
  }),
  component: About,
});

function About() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">About this project</h1>
          <p className="text-sm text-muted-foreground">
            GovConnect is a prototype for Smart India Hackathon problem statement SIH26129 —
            Unified Government Interoperability Platform.
          </p>
          <DemoBadge />
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Problem statement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Government departments run digital platforms that were built independently. Each has
              its own identity system, data format and workflow. A citizen therefore submits the
              same certificate repeatedly, and departments cannot verify information held by
              another department.
            </p>
            <p>
              Replacing these systems is neither realistic nor desirable. The gap is an
              interoperability layer.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Solution scope</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
            <p>• Identity and role-based access for citizens, officers and administrators.</p>
            <p>• API gateway with authentication, authorisation and consent validation.</p>
            <p>• Common data model with per-department field mapping and transformation.</p>
            <p>• Consent lifecycle: request, grant, deny, revoke, expiry, history.</p>
            <p>• Cross-department workflow orchestration and application tracking.</p>
            <p>• Monitoring, failure simulation, retry/queue behaviour and audit trail.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Technology</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Frontend:</strong> TypeScript, React, Vite,
              Tailwind CSS, Axios-based API client, typed service layer, componentised UI.
            </p>
            <p>
              <strong className="text-foreground">Backend target:</strong> Java, Spring Boot, Spring
              Security with JWT, REST/JSON, MySQL or PostgreSQL. The frontend holds no business or
              database logic; it calls REST endpoints only.
            </p>
            <p>
              <strong className="text-foreground">Mock mode:</strong> a mock backend implements the
              same endpoint contract so the platform is fully demonstrable offline. Setting{" "}
              <code className="font-mono">VITE_USE_MOCK_API=false</code> points the same code at the
              Spring Boot service.
            </p>
          </CardContent>
        </Card>

        <Card className="border-warning/40">
          <CardHeader>
            <CardTitle className="text-base">Honest limitations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• No real government API is contacted. All department endpoints are simulated.</p>
            <p>• All citizens, applications and metrics shown are fictional demo data.</p>
            <p>
              • Security controls such as encryption at rest, signed JWT verification and TLS
              enforcement are backend responsibilities and are marked as "Planned / Backend
              Integration Required" in the Security Center.
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
