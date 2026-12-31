import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  Filter,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Layers,
  Lightbulb,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface QuickAccessMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCategory?: (category: string) => void;
}

export type DemographicWindow =
  | "ALL"
  | "STUDENT"
  | "TEENAGER"
  | "WOMEN"
  | "SENIOR"
  | "JOBS"
  | "GENDER_FEMALE"
  | "GENDER_MALE";

interface SchemeItem {
  id: string;
  title: string;
  hindiTitle: string;
  category: DemographicWindow;
  gender?: "ALL" | "FEMALE" | "MALE";
  department: string;
  benefit: string;
  actionUrl: string;
  formId?: string;
  tag: string;
}

export const QUICK_SCHEMES: SchemeItem[] = [
  // 1. Student Window
  {
    id: "SCH-STU-01",
    title: "National Scholarship Portal (NSP) Post-Matric",
    hindiTitle: "राष्ट्रीय छात्रवृत्ति पोर्टल (पोस्ट-मैट्रिक)",
    category: "STUDENT",
    gender: "ALL",
    department: "Ministry of Education",
    benefit: "Up to ₹25,000 / year financial aid for college & diploma students",
    actionUrl: "/citizen/forms",
    formId: "FORM-NSP-SCHOLARSHIP",
    tag: "Scholarship",
  },
  {
    id: "SCH-STU-02",
    title: "CBSE & State Board Digital Marksheet Verification",
    hindiTitle: "डिजिटल अंकतालिका सत्यापन सेवा",
    category: "STUDENT",
    gender: "ALL",
    department: "Department of School Education",
    benefit: "Instant verified academic certificate download in GovLocker",
    actionUrl: "/citizen/locker",
    tag: "Education ID",
  },
  {
    id: "SCH-STU-03",
    title: "Student Concession & Bus/Rail Travel Pass",
    hindiTitle: "विद्यार्थी रियायती बस एवं रेल पास",
    category: "STUDENT",
    gender: "ALL",
    department: "Transport Department",
    benefit: "Up to 75% travel discount for bonafide enrolled students",
    actionUrl: "/citizen/forms",
    tag: "Concession",
  },

  // 2. Teenagers / Youth Window (13-19)
  {
    id: "SCH-TEE-01",
    title: "PM Kaushal Vikas Yojana (PMKVY 4.0) Skill Training",
    hindiTitle: "प्रधानमंत्री कौशल विकास योजना (युवा प्रशिक्षण)",
    category: "TEENAGER",
    gender: "ALL",
    department: "Ministry of Skill Development & Entrepreneurship",
    benefit: "Free industry training, certification & ₹8,000 stipend for youth",
    actionUrl: "/citizen/forms",
    tag: "Skill Training",
  },
  {
    id: "SCH-TEE-02",
    title: "Khelo India National Youth Sports Fellowship",
    hindiTitle: "खेलो इंडिया युवा खेल छात्रवृत्ति",
    category: "TEENAGER",
    gender: "ALL",
    department: "Ministry of Youth Affairs and Sports",
    benefit: "₹5,00,000 annual funding for promising junior athletes",
    actionUrl: "/services",
    tag: "Sports",
  },
  {
    id: "SCH-TEE-03",
    title: "National Apprenticeship Training Scheme (NATS)",
    hindiTitle: "राष्ट्रीय शिक्षुता प्रशिक्षण योजना",
    category: "TEENAGER",
    gender: "ALL",
    department: "Ministry of Education",
    benefit: "1-year on-the-job training with monthly government stipend",
    actionUrl: "/services",
    tag: "Apprenticeship",
  },

  // 3. Girls & Women Window
  {
    id: "SCH-WOM-01",
    title: "Sukanya Samriddhi Yojana (Girl Child Savings)",
    hindiTitle: "सुकन्या समृद्धि योजना (बालिका सुरक्षा)",
    category: "WOMEN",
    gender: "FEMALE",
    department: "Ministry of Finance",
    benefit: "High 8.2% tax-free interest rate for girl child education & future",
    actionUrl: "/citizen/forms",
    tag: "Savings & Grant",
  },
  {
    id: "SCH-WOM-02",
    title: "Mukhyamantri Ladli Behna & Mahila Samman Scheme",
    hindiTitle: "मुख्यमंत्री लाडली बहना एवं महिला सम्मान योजना",
    category: "WOMEN",
    gender: "FEMALE",
    department: "Department of Women & Child Welfare",
    benefit: "₹1,250 monthly direct cash transfer into DBT bank account",
    actionUrl: "/citizen/forms",
    tag: "Monthly DBT",
  },
  {
    id: "SCH-WOM-03",
    title: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    hindiTitle: "प्रधानमंत्री मातृ वंदना योजना (मातृत्व सहायता)",
    category: "WOMEN",
    gender: "FEMALE",
    department: "Ministry of Women and Child Development",
    benefit: "₹5,000 financial incentive for pregnant & lactating mothers",
    actionUrl: "/citizen/forms",
    tag: "Maternity",
  },
  {
    id: "SCH-WOM-04",
    title: "Mahila Samridhi Self-Help Group (SHG) Micro-Loan",
    hindiTitle: "महिला समृद्धि स्वयं सहायता समूह ऋण",
    category: "WOMEN",
    gender: "FEMALE",
    department: "Ministry of Rural Development",
    benefit: "Collateral-free business loans up to ₹2,00,000 at 4% subsidy",
    actionUrl: "/services",
    tag: "Self-Employment",
  },

  // 4. Older / Senior Citizens Window (60+)
  {
    id: "SCH-SEN-01",
    title: "Indira Gandhi National Old Age Pension Scheme (IGNOAPS)",
    hindiTitle: "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना",
    category: "SENIOR",
    gender: "ALL",
    department: "Ministry of Rural Development",
    benefit: "Monthly pension of ₹1,000 - ₹2,500 for senior citizens aged 60+",
    actionUrl: "/citizen/forms",
    tag: "Monthly Pension",
  },
  {
    id: "SCH-SEN-02",
    title: "Ayushman Vayoshri Senior Citizen Healthcare Card",
    hindiTitle: "आयुष्मान वयोश्री वरिष्ठ नागरिक स्वास्थ्य कार्ड",
    category: "SENIOR",
    gender: "ALL",
    department: "National Health Authority (NHA)",
    benefit: "₹5,00,000 cashless hospitalization for all seniors aged 60+",
    actionUrl: "/citizen/forms",
    formId: "FORM-AYUSHMAN",
    tag: "Free Healthcare",
  },
  {
    id: "SCH-SEN-03",
    title: "Senior Citizen National Identity & Travel Concession",
    hindiTitle: "वरिष्ठ नागरिक पहचान एवं यात्रा रियायत कार्ड",
    category: "SENIOR",
    gender: "ALL",
    department: "Ministry of Social Justice",
    benefit: "Concession on transport, priority medical access & tax benefits",
    actionUrl: "/citizen/locker",
    tag: "Identity Card",
  },

  // 5. Jobs & Employment Window
  {
    id: "SCH-JOB-01",
    title: "National Career Service (NCS) Job-Seeker Registration",
    hindiTitle: "राष्ट्रीय करियर सेवा (रोजगार) पंजीकरण",
    category: "JOBS",
    gender: "ALL",
    department: "Ministry of Labour and Employment",
    benefit: "Access to 5,00,000+ active government & private job vacancies",
    actionUrl: "/services",
    tag: "Employment",
  },
  {
    id: "SCH-JOB-02",
    title: "Mega Rozgar Mela & Apprenticeship Fair 2026",
    hindiTitle: "मेगा रोजगार मेला एवं शिक्षुता भर्ती 2026",
    category: "JOBS",
    gender: "ALL",
    department: "State Skill & Employment Exchange",
    benefit: "On-the-spot interviews and job offer letters with government verification",
    actionUrl: "/services",
    tag: "Rozgar Mela",
  },
  {
    id: "SCH-JOB-03",
    title: "Pradhan Mantri Rojgar Protsahan Yojana (PMRPY)",
    hindiTitle: "प्रधानमंत्री रोजगार प्रोत्साहन योजना",
    category: "JOBS",
    gender: "ALL",
    department: "Employees' Provident Fund Organisation (EPFO)",
    benefit: "Government pays 8.33% EPS contribution for new formal employees",
    actionUrl: "/services",
    tag: "Incentive",
  },
];

export function QuickAccessMenu({ open, onOpenChange, onSelectCategory }: QuickAccessMenuProps) {
  const navigate = useNavigate();
  const [activeWindow, setActiveWindow] = useState<DemographicWindow>("ALL");
  const [genderFilter, setGenderFilter] = useState<"ALL" | "FEMALE" | "MALE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const WINDOW_TABS = [
    { id: "ALL", label: "All Schemes", icon: Layers, count: QUICK_SCHEMES.length },
    { id: "STUDENT", label: "Student Window (छात्र)", icon: GraduationCap, count: 3 },
    { id: "TEENAGER", label: "Teenagers & Youth (युवा)", icon: Zap, count: 3 },
    { id: "WOMEN", label: "Girls & Women (महिला)", icon: Sparkles, count: 4 },
    { id: "SENIOR", label: "Senior Citizens (वरिष्ठ)", icon: Users, count: 3 },
    { id: "JOBS", label: "Jobs & Employment (रोजगार)", icon: Briefcase, count: 3 },
  ];

  const filteredSchemes = QUICK_SCHEMES.filter((item) => {
    const matchesWindow =
      activeWindow === "ALL" ||
      item.category === activeWindow;

    const matchesGender =
      genderFilter === "ALL" ||
      item.gender === "ALL" ||
      item.gender === genderFilter;

    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hindiTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.benefit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.department.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesWindow && matchesGender && matchesSearch;
  });

  const handleOpenAction = (url: string) => {
    onOpenChange(false);
    navigate({ to: url });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-0">
        {/* Header with Tricolor accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

        <div className="p-6 space-y-5">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
                  <Sparkles className="size-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold text-foreground">
                    Sarvjan Saathi — Quick Access Citizen Hub
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    त्वरित नागरिक सेवा विंग · Curated schemes & services filtered for your demographic profile.
                  </DialogDescription>
                </div>
              </div>

              {/* Gender Filter Toggle */}
              <div className="flex items-center gap-1 rounded-lg border bg-muted/60 p-1">
                <span className="px-2 text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Filter className="size-3" /> Gender:
                </span>
                <button
                  type="button"
                  onClick={() => setGenderFilter("ALL")}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${genderFilter === "ALL" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setGenderFilter("FEMALE")}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${genderFilter === "FEMALE" ? "bg-emerald-700 text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Female / Girls
                </button>
                <button
                  type="button"
                  onClick={() => setGenderFilter("MALE")}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${genderFilter === "MALE" ? "bg-slate-700 text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Male
                </button>
              </div>
            </div>
          </DialogHeader>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search schemes, scholarships, jobs, or pension programs..."
              className="pl-9 h-10 text-sm"
            />
          </div>

          {/* Window Tabs */}
          <div className="flex flex-wrap gap-2 border-b pb-3">
            {WINDOW_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeWindow === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveWindow(tab.id as DemographicWindow)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                    isActive
                      ? "border-primary bg-primary text-white shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Direct Service Shortcuts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenAction("/citizen/forms")}
              className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-2.5 text-left hover:bg-primary/10 transition-colors"
            >
              <div className="flex size-7 items-center justify-center rounded bg-primary text-white shrink-0">
                <Sparkles className="size-3.5" />
              </div>
              <div className="truncate">
                <span className="block text-xs font-bold text-foreground">Auto-Fill Forms</span>
                <span className="block text-[10px] text-muted-foreground">1-Click Apply</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenAction("/citizen/locker")}
              className="flex items-center gap-2 rounded-lg border border-emerald-600/20 bg-emerald-600/5 p-2.5 text-left hover:bg-emerald-600/10 transition-colors"
            >
              <div className="flex size-7 items-center justify-center rounded bg-emerald-600 text-white shrink-0">
                <FileCheck className="size-3.5" />
              </div>
              <div className="truncate">
                <span className="block text-xs font-bold text-foreground">Create Document</span>
                <span className="block text-[10px] text-muted-foreground">GovLocker Vault</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenAction("/verify")}
              className="flex items-center gap-2 rounded-lg border border-teal-600/20 bg-teal-600/5 p-2.5 text-left hover:bg-teal-600/10 transition-colors"
            >
              <div className="flex size-7 items-center justify-center rounded bg-teal-600 text-white shrink-0">
                <ShieldCheck className="size-3.5" />
              </div>
              <div className="truncate">
                <span className="block text-xs font-bold text-foreground">Verify Document</span>
                <span className="block text-[10px] text-muted-foreground">Check Authenticity</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenAction("/citizen/notifications")}
              className="flex items-center gap-2 rounded-lg border border-amber-600/20 bg-amber-600/5 p-2.5 text-left hover:bg-amber-600/10 transition-colors"
            >
              <div className="flex size-7 items-center justify-center rounded bg-amber-600 text-white shrink-0">
                <Clock className="size-3.5" />
              </div>
              <div className="truncate">
                <span className="block text-xs font-bold text-foreground">Notice Board</span>
                <span className="block text-[10px] text-muted-foreground">Scholarship Alerts</span>
              </div>
            </button>
          </div>

          {/* Filtered Schemes List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Available Government Schemes ({filteredSchemes.length})
              </span>
              <span className="text-[11px] text-muted-foreground">
                Verified against Official Government Guidelines
              </span>
            </div>

            {filteredSchemes.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <p className="text-sm font-semibold text-muted-foreground">No schemes matched your search or filter.</p>
                <p className="text-xs text-muted-foreground mt-1">Try changing the demographic tab or clearing search.</p>
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredSchemes.map((scheme) => (
                  <Card
                    key={scheme.id}
                    className="hover:border-primary/50 transition-all cursor-pointer group bg-card"
                    onClick={() => handleOpenAction(scheme.actionUrl)}
                  >
                    <CardContent className="p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary">
                              {scheme.tag}
                            </Badge>
                            {scheme.gender === "FEMALE" && (
                              <Badge className="bg-emerald-700 text-white text-[9px] px-1.5 py-0">
                                Girls & Women Only
                              </Badge>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors mt-1">
                            {scheme.title}
                          </h4>
                          <p className="font-serif text-[11px] text-muted-foreground font-medium">
                            {scheme.hindiTitle}
                          </p>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                      </div>

                      <p className="text-xs text-muted-foreground">
                        {scheme.benefit}
                      </p>

                      <div className="flex items-center justify-between border-t pt-2 text-[11px] text-muted-foreground">
                        <span>{scheme.department}</span>
                        <span className="text-primary font-semibold flex items-center gap-0.5">
                          Apply / Open <ExternalLink className="size-2.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
