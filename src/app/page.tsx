"use client";

import { useState, useEffect } from "react";
import { 
  Mic, 
  LayoutDashboard, 
  Settings, 
  Search, 
  Filter, 
  Download,
  Moon,
  Sun,
  User,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  TrendingUp,
  Users,
  Loader2
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { StandupCard } from "@/components/StandupCard";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { Toast } from "@/components/Toast";
import { Skeleton, StandupCardSkeleton } from "@/components/Skeleton";
import { askAI, transcribeStandup } from "@/lib/ai";

interface Standup {
  id: string;
  name: string;
  role: string;
  date: string;
  duration: number;
  transcript: string;
  actionItems: string[];
  blockers: string[];
  hasBlocker: boolean;
  team: string;
  createdAt: string;
}

const initialStandups: Standup[] = [
  {
    id: "1",
    name: "Sarah Chen",
    role: "Senior Frontend Engineer",
    date: "2024-03-15",
    duration: 52,
    transcript: "Yesterday I completed the React component migration for the dashboard module. The new virtualization library is working well with our data tables, reducing render times by approximately 40%. I'm now focusing on optimizing the bundle size for the authentication flow.",
    actionItems: ["Review PR #342 for bundle optimizations", "Update component documentation"],
    blockers: [],
    hasBlocker: false,
    team: "Engineering",
    createdAt: "2024-03-15T09:30:00Z"
  },
  {
    id: "2",
    name: "Alex Kumar",
    role: "Backend Engineer",
    date: "2024-03-15",
    duration: 48,
    transcript: "Spent the day debugging the Postgres connection pooling issues in production. Found a memory leak in the connection handler that was causing intermittent failures. Also deployed the new Redis caching layer to reduce database load.",
    actionItems: ["Monitor cache hit rates over next 24 hours"],
    blockers: ["Waiting for SSL certificate renewal from DevOps team"],
    hasBlocker: true,
    team: "Engineering",
    createdAt: "2024-03-15T09:45:00Z"
  },
  {
    id: "3",
    name: "Jordan Taylor",
    role: "DevOps Engineer",
    date: "2024-03-14",
    duration: 55,
    transcript: "Completed the Kubernetes cluster upgrade to version 1.29 across all staging environments. Updated the Terraform modules to support the new node auto-scaling policies. Working on improving the CI/CD pipeline speed.",
    actionItems: ["Schedule production cluster upgrade", "Update runbooks"],
    blockers: ["SSL certificate expiry blocking API gateway deployment"],
    hasBlocker: true,
    team: "Platform",
    createdAt: "2024-03-14T10:15:00Z"
  },
  {
    id: "4",
    name: "Morgan Lee",
    role: "Product Manager",
    date: "2024-03-14",
    duration: 42,
    transcript: "Conducted five user interviews for the new analytics feature. Received positive feedback on the dashboard widgets. Synthesized findings into a PRD for the Q2 roadmap. Meeting with design team today to finalize mockups.",
    actionItems: ["Schedule stakeholder review meeting", "Finalize PRD by Friday"],
    blockers: [],
    hasBlocker: false,
    team: "Product",
    createdAt: "2024-03-14T14:20:00Z"
  },
  {
    id: "5",
    name: "Casey Rivera",
    role: "Full-Stack Engineer",
    date: "2024-03-13",
    duration: 58,
    transcript: "Refactored the authentication service to use the new OAuth 2.1 standards. Implemented PKCE flow for mobile clients. Fixed three critical bugs in the session management that were causing unexpected logouts.",
    actionItems: ["Deploy auth service to staging", "Update mobile SDK documentation"],
    blockers: ["OAuth provider experiencing intermittent downtime"],
    hasBlocker: true,
    team: "Engineering",
    createdAt: "2024-03-13T11:00:00Z"
  },
  {
    id: "6",
    name: "Riley Park",
    role: "Mobile Developer",
    date: "2024-03-13",
    duration: 46,
    transcript: "Implemented the new iOS push notification service with support for rich media attachments. Fixed memory leaks in the image caching layer. Working on SwiftUI migration for the settings screen.",
    actionItems: ["Update APNS certificates", "Test on iOS 17 devices"],
    blockers: [],
    hasBlocker: false,
    team: "Mobile",
    createdAt: "2024-03-13T16:30:00Z"
  },
  {
    id: "7",
    name: "Quinn Zhang",
    role: "Data Engineer",
    date: "2024-03-12",
    duration: 51,
    transcript: "Optimized the ETL pipeline for user analytics, reducing processing time from 4 hours to 45 minutes. Set up monitoring alerts for data quality checks. Created new views for the business intelligence team.",
    actionItems: ["Document new pipeline architecture", "Schedule knowledge sharing session"],
    blockers: [],
    hasBlocker: false,
    team: "Data",
    createdAt: "2024-03-12T09:15:00Z"
  },
  {
    id: "8",
    name: "Avery Johnson",
    role: "QA Engineer",
    date: "2024-03-12",
    duration: 44,
    transcript: "Built automated integration tests for the payment gateway using Cypress. Found and filed seven bugs in the checkout flow. Working on improving test coverage for the mobile responsive layouts.",
    actionItems: ["Fix flaky tests in CI", "Add visual regression testing"],
    blockers: ["Flaky tests in CI pipeline causing build failures"],
    hasBlocker: true,
    team: "QA",
    createdAt: "2024-03-12T13:45:00Z"
  },
  {
    id: "9",
    name: "Skyler White",
    role: "Security Engineer",
    date: "2024-03-11",
    duration: 49,
    transcript: "Completed the quarterly security audit and penetration testing. Identified two medium-risk vulnerabilities in the API layer. Reviewed and updated the incident response playbooks. Conducted security training for the engineering team.",
    actionItems: ["Patch API vulnerabilities", "Update security policies"],
    blockers: [],
    hasBlocker: false,
    team: "Security",
    createdAt: "2024-03-11T10:00:00Z"
  },
  {
    id: "10",
    name: "Dakota Kim",
    role: "UX Designer",
    date: "2024-03-11",
    duration: 43,
    transcript: "Refreshed the design system with new color tokens and typography scales. Created component variants for the dark mode implementation. User testing sessions showed 30% improvement in navigation task completion.",
    actionItems: ["Publish design system updates", "Sync with engineering on implementation"],
    blockers: [],
    hasBlocker: false,
    team: "Design",
    createdAt: "2024-03-11T15:30:00Z"
  },
  {
    id: "11",
    name: "Emma Wilson",
    role: "Engineering Manager",
    date: "2024-03-15",
    duration: 38,
    transcript: "Reviewed sprint progress and adjusted priorities based on customer feedback. Had 1:1s with the backend team. Working on hiring plan for Q2. Coordinated with product on roadmap alignment.",
    actionItems: ["Finalize Q2 hiring plan", "Schedule team retrospective"],
    blockers: ["Budget approval pending for new hires"],
    hasBlocker: true,
    team: "Engineering",
    createdAt: "2024-03-15T17:00:00Z"
  },
  {
    id: "12",
    name: "Lucas Martinez",
    role: "SRE",
    date: "2024-03-14",
    duration: 47,
    transcript: "Improved the on-call rotation documentation and runbooks. Reduced MTTR by 25% through better alerting thresholds. Updated the disaster recovery procedures and tested failover procedures.",
    actionItems: ["Update incident post-mortems", "Schedule DR drill"],
    blockers: [],
    hasBlocker: false,
    team: "Platform",
    createdAt: "2024-03-14T11:30:00Z"
  }
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"home" | "dashboard" | "settings">("home");
  const [standups, setStandups] = useState<Standup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "name" | "duration">("date");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{message: string; type: "success" | "error"} | null>(null);
  const [isRecordingProcessing, setIsRecordingProcessing] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [userName, setUserName] = useState("Team Member");
  const [weeklySummary, setWeeklySummary] = useState("");
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    transcript: "",
    team: "Engineering"
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = localStorage.getItem("standups");
    const savedName = localStorage.getItem("userName");
    const savedDarkMode = localStorage.getItem("darkMode");
    
    if (saved) {
      setStandups(JSON.parse(saved));
    } else {
      setStandups(initialStandups);
    }
    
    if (savedName) setUserName(savedName);
    if (savedDarkMode) setDarkMode(savedDarkMode === "true");
    
    setTimeout(() => setLoading(false), 800);
  }, []);

  useEffect(() => {
    localStorage.setItem("standups", JSON.stringify(standups));
  }, [standups]);

  useEffect(() => {
    localStorage.setItem("userName", userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const filteredStandups = standups.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.transcript.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.team.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedStandups = [...filteredStandups].sort((a, b) => {
    if (sortBy === "date") return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortBy === "name") return a.name.localeCompare(b.name);
    return b.duration - a.duration;
  });

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      setStandups((prev) => prev.filter((s) => s.id !== id));
      setDeletingId(null);
      setToast({ message: "Standup deleted successfully", type: "success" });
    }, 300);
  };

  const handleRecordingComplete = async (duration: number) => {
    setIsRecordingProcessing(true);
    
    const mockTranscript = "Yesterday I worked on refactoring the user authentication module to support multi-factor authentication. I also fixed three critical bugs related to session timeout handling. Today I'm planning to review the pull requests from the junior developers and help with the API documentation. I'm currently blocked waiting for access to the staging environment from the DevOps team.";
    
    try {
      const result = await transcribeStandup(mockTranscript);
      
      const newStandup: Standup = {
        id: Date.now().toString(),
        name: userName,
        role: "Team Member",
        date: new Date().toISOString().split("T")[0],
        duration,
        transcript: result.transcript,
        actionItems: result.actionItems.length > 0 ? result.actionItems : ["Review PRs", "Update documentation"],
        blockers: result.blockers,
        hasBlocker: result.blockers.length > 0,
        team: "Engineering",
        createdAt: new Date().toISOString()
      };
      
      setStandups((prev) => [newStandup, ...prev]);
      setToast({ message: "Standup recorded and transcribed", type: "success" });
    } catch (error) {
      setToast({ message: "Failed to process recording", type: "error" });
    } finally {
      setIsRecordingProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    
    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.transcript.trim()) errors.transcript = "Transcript is required";
    if (!formData.role.trim()) errors.role = "Role is required";
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const newStandup: Standup = {
      id: Date.now().toString(),
      name: formData.name,
      role: formData.role,
      date: new Date().toISOString().split("T")[0],
      duration: 45,
      transcript: formData.transcript,
      actionItems: [],
      blockers: [],
      hasBlocker: formData.transcript.toLowerCase().includes("block") || formData.transcript.toLowerCase().includes("waiting"),
      team: formData.team,
      createdAt: new Date().toISOString()
    };

    setStandups((prev) => [newStandup, ...prev]);
    setFormData({ name: "", role: "", transcript: "", team: "Engineering" });
    setFormErrors({});
    setToast({ message: "Standup added successfully", type: "success" });
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(standups, null, 2);
    navigator.clipboard.writeText(dataStr);
    setToast({ message: "Data copied to clipboard", type: "success" });
  };

  const generateWeeklySummary = async () => {
    if (standups.length === 0) {
      setToast({ message: "No standups to summarize", type: "error" });
      return;
    }
    
    setIsGeneratingSummary(true);
    try {
      const summaries = standups.slice(0, 5).map(s => `${s.name}: ${s.transcript}`);
      const summary = await askAI(
        `Summarize these standups concisely:\n${summaries.join("\n")}`,
        "You are a team lead creating a weekly summary. Highlight key accomplishments, ongoing work, and critical blockers."
      );
      setWeeklySummary(summary);
    } catch (error) {
      setToast({ message: "Failed to generate summary", type: "error" });
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const stats = {
    total: standups.length,
    withBlockers: standups.filter((s) => s.hasBlocker).length,
    avgDuration: standups.length > 0 ? Math.round(standups.reduce((acc, s) => acc + s.duration, 0) / standups.length) : 0,
    todayCount: standups.filter((s) => s.date === new Date().toISOString().split("T")[0]).length
  };

  const blockerRate = stats.total > 0 ? Math.round((stats.withBlockers / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen bg-bg-base">
      <nav className="sticky top-0 z-40 h-12 border-b border-border-default bg-bg-base/95 backdrop-blur supports-[backdrop-filter]:bg-bg-base/60">
        <div className="h-full max-w-[1200px] mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-accent" />
            <span className="font-bold text-text-primary">StandupSync</span>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab("home")}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium interactive flex items-center gap-2",
                activeTab === "home" 
                  ? "bg-accent/10 text-accent" 
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )}
            >
              <Mic className="w-4 h-4" />
              Home
            </button>
            <button
              onClick={() => setActiveTab("dashboard")}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium interactive flex items-center gap-2",
                activeTab === "dashboard" 
                  ? "bg-accent/10 text-accent" 
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium interactive flex items-center gap-2",
                activeTab === "settings" 
                  ? "bg-accent/10 text-accent" 
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-4 py-6">
        {activeTab === "home" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-text-primary tracking-tight">Daily Standups</h1>
                <p className="text-sm text-text-secondary mt-1">Async voice updates from your team</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                  <input
                    type="text"
                    placeholder="Search standups..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 w-full sm:w-64 pl-9 pr-4 rounded-md border border-border-default bg-bg-base text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-9 px-3 rounded-md border border-border-default bg-bg-base text-sm text-text-primary focus:border-accent focus:outline-none"
                >
                  <option value="date">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="duration">Sort by Duration</option>
                </select>
              </div>
            </div>

            <VoiceRecorder 
              onRecordingComplete={handleRecordingComplete} 
              isProcessing={isRecordingProcessing} 
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
                  Recent Updates ({sortedStandups.length})
                </h2>
                <button
                  onClick={() => setStandups([])}
                  className="text-xs text-text-tertiary hover:text-color-error interactive"
                >
                  Clear all
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <StandupCardSkeleton key={i} />
                  ))}
                </div>
              ) : sortedStandups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border-default rounded-lg bg-bg-raised/50">
                  <Mic className="w-12 h-12 text-text-tertiary mb-4" />
                  <h3 className="text-lg font-semibold text-text-primary mb-1">No standups yet</h3>
                  <p className="text-sm text-text-secondary mb-4">Record your first update to get started</p>
                  <button
                    onClick={() => document.getElementById("recorder")?.scrollIntoView({ behavior: "smooth" })}
                    className="px-4 py-2 bg-accent text-bg-base rounded-md text-sm font-medium hover:bg-accent-hover interactive"
                  >
                    Record Standup
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {sortedStandups.map((standup) => (
                    <StandupCard
                      key={standup.id}
                      standup={standup}
                      onDelete={handleDelete}
                      isDeleting={deletingId === standup.id}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-bg-raised border border-border-default rounded-lg p-6">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
                Manual Entry
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Sarah Chen"
                      className={cn(
                        "w-full h-9 px-3 rounded-md border bg-bg-base text-sm focus:outline-none focus:ring-2",
                        formErrors.name 
                          ? "border-color-error focus:ring-color-error/20" 
                          : "border-border-default focus:border-accent focus:ring-accent/20"
                      )}
                    />
                    {formErrors.name && (
                      <p className="text-xs text-color-error mt-1">{formErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">
                      Role
                    </label>
                    <input
                      type="text"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      placeholder="e.g., Senior Engineer"
                      className={cn(
                        "w-full h-9 px-3 rounded-md border bg-bg-base text-sm focus:outline-none focus:ring-2",
                        formErrors.role 
                          ? "border-color-error focus:ring-color-error/20" 
                          : "border-border-default focus:border-accent focus:ring-accent/20"
                      )}
                    />
                    {formErrors.role && (
                      <p className="text-xs text-color-error mt-1">{formErrors.role}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Update
                  </label>
                  <textarea
                    value={formData.transcript}
                    onChange={(e) => setFormData({ ...formData, transcript: e.target.value })}
                    placeholder="What did you work on yesterday? What are you working on today? Any blockers?"
                    rows={3}
                    className={cn(
                      "w-full px-3 py-2 rounded-md border bg-bg-base text-sm focus:outline-none focus:ring-2 resize-none",
                      formErrors.transcript 
                        ? "border-color-error focus:ring-color-error/20" 
                        : "border-border-default focus:border-accent focus:ring-accent/20"
                    )}
                  />
                  {formErrors.transcript && (
                    <p className="text-xs text-color-error mt-1">{formErrors.transcript}</p>
                  )}
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-accent text-bg-base rounded-md text-sm font-medium hover:bg-accent-hover interactive flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Add Standup
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">Dashboard</h1>
              <p className="text-sm text-text-secondary mt-1">Team insights and metrics</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-tertiary uppercase tracking-wider">Total Standups</p>
                    <p className="text-2xl font-bold text-text-primary mt-1">{stats.total}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Mic className="w-5 h-5 text-accent" />
                  </div>
                </div>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-tertiary uppercase tracking-wider">Active Blockers</p>
                    <p className="text-2xl font-bold text-color-error mt-1">{stats.withBlockers}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-color-error/10 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-color-error" />
                  </div>
                </div>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-tertiary uppercase tracking-wider">Avg Duration</p>
                    <p className="text-2xl font-bold text-text-primary mt-1">{stats.avgDuration}s</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-color-success/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-color-success" />
                  </div>
                </div>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-text-tertiary uppercase tracking-wider">Today's Updates</p>
                    <p className="text-2xl font-bold text-text-primary mt-1">{stats.todayCount}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-accent" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-bg-raised border border-border-default rounded-lg p-6">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
                  Blocker Rate
                </h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-2 bg-bg-overlay rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-color-error transition-all duration-500"
                        style={{ width: `${blockerRate}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-color-error">{blockerRate}%</span>
                </div>
                <p className="text-xs text-text-tertiary mt-2">
                  {stats.withBlockers} out of {stats.total} standups report blockers
                </p>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-6">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
                  Team Distribution
                </h3>
                <div className="space-y-3">
                  {["Engineering", "Product", "Design", "Platform"].map((team) => {
                    const count = standups.filter((s) => s.team === team).length;
                    const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                    return (
                      <div key={team} className="flex items-center gap-3">
                        <span className="text-sm text-text-secondary w-24">{team}</span>
                        <div className="flex-1 h-1.5 bg-bg-overlay rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-accent rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-text-tertiary w-8 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-bg-raised border border-border-default rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
                  Weekly Summary
                </h3>
                <button
                  onClick={generateWeeklySummary}
                  disabled={isGeneratingSummary}
                  className="px-3 py-1.5 bg-accent/10 text-accent rounded-md text-xs font-medium hover:bg-accent/20 interactive disabled:opacity-50 flex items-center gap-2"
                >
                  {isGeneratingSummary ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <TrendingUp className="w-3 h-3" />
                  )}
                  Generate AI Summary
                </button>
              </div>
              {weeklySummary ? (
                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-text-secondary leading-relaxed">{weeklySummary}</p>
                </div>
              ) : (
                <div className="text-center py-8 border border-dashed border-border-default rounded-lg">
                  <p className="text-sm text-text-tertiary">Generate a weekly summary using AI</p>
                </div>
              )}
            </div>

            <div className="bg-bg-raised border border-border-default rounded-lg p-6">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
                Recent Activity
              </h3>
              <div className="space-y-3">
                {standups.slice(0, 5).map((standup) => (
                  <div key={standup.id} className="flex items-center gap-3 py-2 border-b border-border-default last:border-0">
                    <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary truncate">
                        {standup.name} submitted a {standup.duration}s update
                      </p>
                      <p className="text-xs text-text-tertiary">{formatDate(standup.date)}</p>
                    </div>
                    {standup.hasBlocker && (
                      <span className="px-2 py-0.5 rounded-full text-xs bg-color-error/10 text-color-error">
                        Blocker
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-6 animate-fade-in max-w-2xl">
            <div>
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
              <p className="text-sm text-text-secondary mt-1">Manage your preferences</p>
            </div>

            <div className="bg-bg-raised border border-border-default rounded-lg p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">Dark Mode</h3>
                  <p className="text-xs text-text-secondary mt-0.5">Toggle between dark and light themes</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    "w-11 h-6 rounded-full transition-colors relative",
                    darkMode ? "bg-accent" : "bg-bg-overlay"
                  )}
                >
                  <span className={cn(
                    "absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform",
                    darkMode ? "translate-x-5" : "translate-x-0"
                  )}>
                    {darkMode ? <Moon className="w-3 h-3 text-bg-base" /> : <Sun className="w-3 h-3 text-bg-base" />}
                  </span>
                </button>
              </div>

              <div className="border-t border-border-default pt-6">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Profile</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">
                      Display Name
                    </label>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-text-tertiary" />
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="e.g., Alex Kumar"
                        className="flex-1 h-9 px-3 rounded-md border border-border-default bg-bg-base text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-border-default pt-6">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Data</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-secondary">Export Standup Data</p>
                    <p className="text-xs text-text-tertiary">Copy all data to clipboard as JSON</p>
                  </div>
                  <button
                    onClick={handleExport}
                    className="px-4 py-2 border border-border-default rounded-md text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-hover interactive flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
              </div>

              <div className="border-t border-border-default pt-6">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Integrations</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border-default bg-bg-base">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-[#4A154B] flex items-center justify-center text-white text-xs font-bold">
                        Slack
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">Slack</p>
                        <p className="text-xs text-text-tertiary">Post daily summaries to channel</p>
                      </div>
                    </div>
                    <button className="px-3 py-1.5 bg-accent text-bg-base rounded-md text-xs font-medium hover:bg-accent-hover interactive">
                      Connect
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border-default bg-bg-base">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-[#5865F2] flex items-center justify-center text-white text-xs font-bold">
                        Discord
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">Discord</p>
                        <p className="text-xs text-text-tertiary">Send blocker alerts to server</p>
                      </div>
                    </div>
                    <button className="px-3 py-1.5 bg-accent text-bg-base rounded-md text-xs font-medium hover:bg-accent-hover interactive">
                      Connect
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}