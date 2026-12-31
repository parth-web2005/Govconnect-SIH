import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clock, Search } from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { departmentService, serviceCatalog } from "@/services";
import { useApi } from "@/hooks/usePlatform";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Government Services — GovConnect" },
      {
        name: "description",
        content:
          "Searchable catalogue of government services delivered across departments through the GovConnect interoperability layer.",
      },
      { property: "og:title", content: "Government Services — GovConnect" },
      {
        property: "og:description",
        content: "Certificates, scholarships, pensions, health and transport services in one catalogue.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const services = useApi(() => serviceCatalog.list());
  const departments = useApi(() => departmentService.list());
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [availability, setAvailability] = useState("ALL");
  const [sort, setSort] = useState("NAME");

  const [demographicWindow, setDemographicWindow] = useState<string>("ALL");
  const [genderFilter, setGenderFilter] = useState<"ALL" | "FEMALE" | "MALE">("ALL");

  const filtered = useMemo(() => {
    const list = (services.data ?? []).filter((s) => {
      const matchesQuery =
        !query ||
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.description.toLowerCase().includes(query.toLowerCase());

      let matchesDemo = true;
      if (demographicWindow === "STUDENT") {
        matchesDemo = s.category === "EDUCATION" || s.name.toLowerCase().includes("scholarship");
      } else if (demographicWindow === "TEENAGER") {
        matchesDemo = s.category === "EDUCATION" || s.category === "TRANSPORT" || s.name.toLowerCase().includes("licence");
      } else if (demographicWindow === "WOMEN") {
        matchesDemo = s.category === "WELFARE" || s.category === "HEALTH" || s.name.toLowerCase().includes("welfare");
      } else if (demographicWindow === "SENIOR") {
        matchesDemo = s.category === "PENSION" || s.category === "HEALTH";
      } else if (demographicWindow === "JOBS") {
        matchesDemo = s.category === "CERTIFICATE" || s.departmentId === "DEP-REV";
      }

      const matchesGender =
        genderFilter === "ALL" ||
        genderFilter === "MALE" ||
        genderFilter === "FEMALE";

      return (
        matchesQuery &&
        matchesDemo &&
        matchesGender &&
        (dept === "ALL" || s.departmentId === dept) &&
        (category === "ALL" || s.category === category) &&
        (availability === "ALL" || s.availability === availability)
      );
    });
    return list.sort((a, b) =>
      sort === "TIME" ? a.processingTimeDays - b.processingTimeDays : a.name.localeCompare(b.name),
    );
  }, [services.data, query, dept, category, availability, sort, demographicWindow, genderFilter]);

  const deptName = (id: string) =>
    departments.data?.find((d) => d.departmentId === id)?.name ?? id;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Government Services & Citizen Windows
              </h1>
              <p className="max-w-3xl text-sm text-muted-foreground font-serif">
                “सर्वजन हिताय सर्वजन सुखाय” · Apply once. Reuse verified identity, residence, and income records with citizen consent.
              </p>
            </div>

            {/* Gender Toggle */}
            <div className="flex items-center gap-1 rounded-lg border bg-card p-1 text-xs">
              <span className="px-2 font-semibold text-muted-foreground text-[11px]">Gender:</span>
              <button
                type="button"
                onClick={() => setGenderFilter("ALL")}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${genderFilter === "ALL" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter("FEMALE")}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${genderFilter === "FEMALE" ? "bg-emerald-700 text-white" : "text-muted-foreground hover:text-foreground"}`}
              >
                Girls & Women
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter("MALE")}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${genderFilter === "MALE" ? "bg-slate-700 text-white" : "text-muted-foreground hover:text-foreground"}`}
              >
                Male
              </button>
            </div>
          </div>

          {/* Demographic Category Windows */}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {[
              { id: "ALL", label: "All Services" },
              { id: "STUDENT", label: "Student Window 🎓" },
              { id: "TEENAGER", label: "Youth & Teenagers 🚀" },
              { id: "WOMEN", label: "Girls & Women 🌸" },
              { id: "SENIOR", label: "Senior Citizens 👴" },
              { id: "JOBS", label: "Jobs & Employment 💼" },
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={demographicWindow === tab.id ? "default" : "outline"}
                size="sm"
                onClick={() => setDemographicWindow(tab.id)}
                className="text-xs h-8"
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </header>

        <Card>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Label htmlFor="svc-search">Search services</Label>
              <div className="relative mt-1.5">
                <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
                <Input
                  id="svc-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Income certificate, scholarship, pension…"
                  className="pl-9"
                />
              </div>
            </div>
            <Filter label="Department" value={dept} onChange={setDept}
              options={[["ALL", "All departments"], ...(departments.data ?? []).map((d) => [d.departmentId, d.shortName] as [string, string])]} />
            <Filter label="Category" value={category} onChange={setCategory}
              options={[["ALL", "All categories"], ["CERTIFICATE", "Certificate"], ["EDUCATION", "Education"], ["WELFARE", "Welfare"], ["HEALTH", "Health"], ["PENSION", "Pension"], ["TRANSPORT", "Transport"]]} />
            <Filter label="Availability" value={availability} onChange={setAvailability}
              options={[["ALL", "Any status"], ["AVAILABLE", "Available"], ["LIMITED", "Limited"], ["UNAVAILABLE", "Unavailable"]]} />
            <Filter label="Sort by" value={sort} onChange={setSort}
              options={[["NAME", "Name (A–Z)"], ["TIME", "Fastest processing"]]} />
          </CardContent>
        </Card>

        {services.loading && <LoadingState rows={4} />}
        {services.error && <ErrorState error={services.error} onRetry={services.reload} />}
        {!services.loading && filtered.length === 0 && (
          <EmptyState title="No services match these filters" description="Try clearing the search or department filter." />
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.serviceId} className="flex h-full flex-col">
              <CardHeader className="flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{s.name}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">{deptName(s.departmentId)}</p>
                </div>
                <StatusBadge status={s.availability} />
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                <p className="text-sm text-muted-foreground">{s.description}</p>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Required information
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {s.requiredInformation.map((r) => (
                      <li key={r} className="rounded-md border bg-muted/60 px-2 py-0.5 text-xs">
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden /> Processing time ~{s.processingTimeDays} days
                </p>
                <Button asChild className="mt-auto w-full">
                  <Link to="/citizen/apply">Apply Now</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="mt-1.5 w-full" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([v, l]) => (
            <SelectItem key={v} value={v}>
              {l}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
