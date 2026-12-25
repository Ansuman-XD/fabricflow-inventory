import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  Factory,
  FileBarChart2,
  FileSpreadsheet,
  Filter,
  Layers3,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  PackageCheck,
  Plus,
  Printer,
  RefreshCcw,
  ScanLine,
  Search,
  Settings2,
  Shirt,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast, Toaster } from "sonner";

import {
  addOpeningStock,
  addPurchase,
  closeLot,
  completeLot,
  createAssignment,
  createChallan,
  createLot,
  getDemoSnapshot,
  isRollUsable,
  issueFabric,
  reconcileChallan,
  recordProduction,
  resetDemoData,
  signIn,
  signOut,
  unlockClosedLot,
  type DemoSnapshot,
  type Lot,
  type ProductionEntry,
} from "@/services/data";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DesignLibraryPanel, FabricDialog, SuppliersTab, WorkOrderDialog } from "@/components/workflow/Phase1Forms";
import { FabricCheckingTab, PurchaseDialog } from "@/components/workflow/Phase2Forms";
import { LayeringCuttingTab, LeftoversTab, StageBoardTab } from "@/components/workflow/Phase3Forms";
import { AssignmentDialog, BundlesTab, HoldQueueTab, ProductionDialog } from "@/components/workflow/Phase4Forms";
import { HemmingTab, TrimsAccessoriesTab } from "@/components/workflow/Phase5Forms";
import { FinalQcTab, IroningTab, ReworkTab } from "@/components/workflow/Phase6Forms";
import { TaggingTab } from "@/components/workflow/Phase7Forms";

type NavGroup = "HOME" | "INVENTORY" | "LOTS & DESIGNS" | "PRODUCTION" | "DISPATCH" | "OFFICE";
type Section =
  | "Today's work"
  | "Fabric"
  | "Leftovers"
  | "Trims & accessories"
  | "Fabric checking"
  | "Suppliers"
  | "Lots & designs"
  | "Stage board"
  | "Layering & cutting"
  | "Bundles"
  | "Daily log"
  | "Hold queue"
  | "Hemming"
  | "Final QC"
  | "Rework"
  | "Ironing"
  | "Tagging"
  | "Dispatch & labels"
  | "Performance"
  | "Reports"
  | "Settings";
type ModalName = "purchase" | "opening" | "lot" | "assignment" | "production" | "issue" | "dispatch" | "reconcile" | null;

const GROUP_LABELS: Record<NavGroup, string> = {
  HOME: "Home",
  INVENTORY: "Inventory",
  "LOTS & DESIGNS": "Lots & designs",
  PRODUCTION: "Production",
  DISPATCH: "Dispatch",
  OFFICE: "Office",
};

const navigation: { name: Section; group: NavGroup; icon: typeof Activity; ownerOnly?: boolean; number?: number }[] = [
  { name: "Today's work", group: "HOME", icon: BarChart3 },
  { name: "Fabric", group: "INVENTORY", icon: Boxes },
  { name: "Leftovers", group: "INVENTORY", icon: Package },
  { name: "Trims & accessories", group: "INVENTORY", icon: Sparkles },
  { name: "Fabric checking", group: "INVENTORY", icon: ClipboardCheck, ownerOnly: true },
  { name: "Suppliers", group: "INVENTORY", icon: Factory, ownerOnly: true },
  { name: "Lots & designs", group: "LOTS & DESIGNS", icon: Layers3 },
  { name: "Stage board", group: "PRODUCTION", icon: Activity, number: 1 },
  { name: "Layering & cutting", group: "PRODUCTION", icon: Layers3, number: 2 },
  { name: "Bundles", group: "PRODUCTION", icon: Package, number: 3 },
  { name: "Daily log", group: "PRODUCTION", icon: ClipboardList, number: 4 },
  { name: "Hold queue", group: "PRODUCTION", icon: AlertCircle, number: 5 },
  { name: "Hemming", group: "PRODUCTION", icon: Shirt, number: 6 },
  { name: "Final QC", group: "PRODUCTION", icon: CheckCircle2, number: 7 },
  { name: "Rework", group: "PRODUCTION", icon: RefreshCcw, number: 8 },
  { name: "Ironing", group: "PRODUCTION", icon: PackageCheck, number: 9 },
  { name: "Tagging", group: "PRODUCTION", icon: ScanLine, number: 10 },
  { name: "Dispatch & labels", group: "DISPATCH", icon: Truck },
  { name: "Performance", group: "OFFICE", icon: Users, ownerOnly: true },
  { name: "Reports", group: "OFFICE", icon: FileBarChart2, ownerOnly: true },
  { name: "Settings", group: "OFFICE", icon: Settings2, ownerOnly: true },
];

const screenHelp: Record<Section, string> = {
  "Today's work": "See stock, open work orders and pending work.",
  Fabric: "See fabric in stock and record new purchases.",
  Leftovers: "See leftover fabric that can be used again.",
  "Trims & accessories": "Manage buttons, threads, lining and other items.",
  "Fabric checking": "Check new fabric for colour and damage before use.",
  Suppliers: "Add and edit fabric suppliers.",
  "Lots & designs": "Create designs and work orders.",
  "Stage board": "See how many pieces are at each step.",
  "Layering & cutting": "Issue fabric to a work order and record cut pieces.",
  Bundles: "Group cut pieces by size and give them to a karigar.",
  "Daily log": "Record stitched pieces, defects and wastage.",
  "Hold queue": "Give replacement fabric to pieces with a fabric defect.",
  Hemming: "Finish hems and attach buttons and trims.",
  "Final QC": "Check each piece. Pass it or send it back.",
  Rework: "Finish repairs on pieces that failed QC.",
  Ironing: "Press and fold pieces that passed QC.",
  Tagging: "Give each finished piece its serial number.",
  "Dispatch & labels": "Print labels, send pieces to stores and confirm receipt.",
  Performance: "See each worker's output and quality.",
  Reports: "Download Excel reports.",
  Settings: "Sign out, install the app or reset demo data.",
};

const periods = [
  { label: "Today", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
];

const money = (value: number): string => `₹${Math.round(value).toLocaleString("en-IN")}`;
const compact = (value: number): string => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(value));
const dateLabel = (value: string): string => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${value}T00:00:00`));
const classNames = (...values: (string | false | undefined)[]): string => values.filter(Boolean).join(" ");
const lotStatusBadgeClass = (status: Lot["status"]): string => {
  switch (status) {
    case "In Progress":
    case "In Layering":
    case "In Cutting":
      return "status-in-progress";
    case "Planned":
      return "status-planned";
    case "Completed":
      return "status-completed";
    default:
      return "status-closed";
  }
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StitchTrack — Production, inventory & dispatch" },
      { name: "description", content: "Keep fabric, production, people and dispatch moving together with StitchTrack." },
      { property: "og:title", content: "StitchTrack — Production, inventory & dispatch" },
      { property: "og:description", content: "A thoughtful workspace for production, fabric and dispatch." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#173a2c" },
    ],
    links: [{ rel: "manifest", href: "/manifest.webmanifest" }, { rel: "apple-touch-icon", href: "/icon-192.png" }],
  }),
  component: StitchTrackApp,
});

function StitchTrackApp() {
  const [snapshot, setSnapshot] = useState<DemoSnapshot | null | undefined>(undefined);
  const [section, setSection] = useState<Section>("Today's work");
  const [openGroup, setOpenGroup] = useState<NavGroup | null>("HOME");
  const [period, setPeriod] = useState(30);
  const [modal, setModal] = useState<ModalName>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [online, setOnline] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [labelLotFilter, setLabelLotFilter] = useState("all");
  const reload = () => setSnapshot(getDemoSnapshot());

  useEffect(() => {
    setSnapshot(getDemoSnapshot());
    setOnline(navigator.onLine);
    const updateOnline = () => setOnline(navigator.onLine);
    const handleInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    window.addEventListener("beforeinstallprompt", handleInstall);
      void import("@/services/pwa").then(({ registerOfflineApp }) => registerOfflineApp());
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      window.removeEventListener("beforeinstallprompt", handleInstall);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenu(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenu]);

  const transact = (action: () => unknown, message: string) => {
    try {
      action();
      reload();
      setModal(null);
      setError("");
      toast.success(message);
    } catch (caught) {
      const description = caught instanceof Error ? caught.message : "Please check the details and try again.";
      setError(description);
      toast.error(description);
    }
  };

  const onSignIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = formValues(event);
    try {
      signIn(values["username"] ?? "", values["password"] ?? "");
      setSnapshot(getDemoSnapshot());
      setSection("Today's work");
      toast.success("Welcome to StitchTrack");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
    }
  };

  const doSignOut = () => {
    signOut();
    setSnapshot(null);
    setSection("Today's work");
    setError("");
  };

  const onSubmitModal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = formValues(event);
    const text = (key: string, fallback = "") => values[key] || fallback;
    const number = (key: string) => Number(values[key] ?? 0);
    const date = text("date", new Date().toISOString().slice(0, 10));
    const action = () => {
      switch (modal) {
        case "opening":
          addOpeningStock({ date, fabricId: text("fabricId"), meters: number("meters") });
          break;
        case "production": {
          const entry: Omit<ProductionEntry, "id" | "date" | "workerId" | "lotId"> & { date?: string } = {
            assignmentId: text("assignmentId"), piecesCompleted: number("piecesCompleted"), defects: number("defects"), wastageMeters: number("wastageMeters"),
            wastageTag: text("wastageTag", "Measured") as "Measured" | "Estimated", returnedMeters: number("returnedMeters"),
            defectReason: text("defectReason", "Other") as ProductionEntry["defectReason"], notes: text("notes"), date,
          };
          recordProduction(entry);
          break;
        }
        case "issue":
          issueFabric({ fabricId: text("fabricId"), meters: number("meters"), note: text("note") });
          break;
        case "dispatch":
          createChallan({ storeId: text("storeId"), serials: text("serials").split(/[\s,;]+/) });
          break;
        case "reconcile":
          reconcileChallan(text("challanId"), text("serials").split(/[\s,;]+/));
          break;
        default:
          break;
      }
    };
    const messages: Record<Exclude<ModalName, null>, string> = {
      purchase: "Purchase and rolls added to stock",
      opening: "Opening stock recorded",
      lot: "Work order created",
      assignment: "Work assigned to the team",
      production: "Production entry saved",
      issue: "Fabric issued from stock",
      dispatch: "Dispatch challan created",
      reconcile: "Receipt reconciliation saved",
    };
    transact(action, messages[modal ?? "opening"]);
  };

  const showInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  if (snapshot === undefined) {
    return <main className="boot-screen"><div className="boot-mark"><Factory size={22} /></div><p>Opening your workspace…</p></main>;
  }
  if (!snapshot) {
    return <LoginScreen onSubmit={onSignIn} error={error} setError={setError} />;
  }

  const isOwner = snapshot.user.role === "owner";
  const allowedNavigation = navigation.filter((item) => isOwner || !item.ownerOnly);
  const activeItem = allowedNavigation.find((item) => item.name === section) ?? allowedNavigation[0]!;
  const activeSection = activeItem.name;
  const navGroups = [...new Set(allowedNavigation.map((item) => item.group))];
  const lowStock = snapshot.fabrics.some((fabric) => fabric.stockMeters < fabric.lowStockThreshold);

  const navigateTo = (next: Section) => {
    const target = allowedNavigation.find((item) => item.name === next);
    if (!target) return;
    setSection(target.name);
    setOpenGroup(target.group);
    setMobileMenu(false);
  };

  return (
    <div className="app-shell">
      <Toaster position="top-right" richColors closeButton />
      <aside className={classNames("sidebar", mobileMenu && "sidebar-open")}>
        <div className="brand-lockup"><div className="brand-mark"><Factory size={19} strokeWidth={2.2} /></div><span>stitch<span className="brand-light">track</span><sup>®</sup></span></div>
        <div className="workspace-switch"><div className="workspace-avatar">M</div><div className="workspace-copy"><strong>Meridian Studio</strong><span>Production floor</span></div><ChevronDown size={15} /></div>
        <nav className="main-nav" aria-label="Main navigation" style={{ overflowY: "auto", flex: 1 }}>
          {navGroups.map((group) => {
            const items = allowedNavigation.filter((item) => item.group === group);
            const isSingle = items.length === 1;
            const isOpen = openGroup === group;
            if (isSingle) {
              const item = items[0]!;
              const Icon = item.icon;
              return (
                <div className="nav-group" key={group}>
                  <button
                    type="button"
                    className={classNames("nav-item", activeSection === item.name && "nav-item-active")}
                    aria-current={activeSection === item.name ? "page" : undefined}
                    onClick={() => navigateTo(item.name)}
                  >
                    <Icon size={17} strokeWidth={1.85} />
                    <span>{item.name}</span>
                  </button>
                </div>
              );
            }
            return (
              <div className="nav-group" key={group}>
                <button
                  type="button"
                  className="nav-label"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroup((prev) => (prev === group ? null : group))}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "0.45rem 0.65rem",
                    marginBottom: "0.2rem",
                    borderRadius: "0.5rem",
                    background: isOpen ? "#edf2e9" : "#f5f7f3",
                    color: isOpen ? "#173a2c" : "#4b554e",
                    fontWeight: 650,
                    border: "1px solid #e2e7df",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    {group}
                    {group === "INVENTORY" && lowStock && <i className="nav-dot" />}
                  </span>
                  {isOpen ? <ChevronDown size={15} strokeWidth={2.2} /> : <ChevronRight size={15} strokeWidth={2.2} />}
                </button>
                {isOpen && items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.name}
                      className={classNames("nav-item", activeSection === item.name && "nav-item-active")}
                      aria-current={activeSection === item.name ? "page" : undefined}
                      onClick={() => navigateTo(item.name)}
                    >
                      <Icon size={17} strokeWidth={1.85} />
                      <span>{item.number ? `${item.number} ${item.name}` : item.name}</span>
                      {item.name === "Fabric" && lowStock && <i className="nav-dot" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-card-icon"><CircleHelp size={17} /></div><strong>Need a hand?</strong><span>Explore the getting started guide.</span><button onClick={() => toast.info("Your StitchTrack team can help you get started.")}>Open help <ArrowRight size={13} /></button></div>
          <button className="profile-row" onClick={doSignOut}><div className="profile-avatar">{snapshot.user.name.split(" ").map((part) => part[0]).join("")}</div><div className="profile-copy"><strong>{snapshot.user.name}</strong><span>{isOwner ? "Owner account" : "Production staff"}</span></div><LogOut size={15} className="profile-signout" /></button>
        </div>
      </aside>

      {mobileMenu && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={19} /></button><div className="breadcrumbs"><span>{GROUP_LABELS[activeItem.group]}</span><ChevronRight size={14} /><strong>{activeItem.name}</strong></div></div>
          <div className="topbar-right"><div className={classNames("online-pill", !online && "offline-pill")}><span />{online ? "All changes saved" : "Working offline"}</div><button className="icon-button" aria-label="Search the workspace" onClick={() => { navigateTo("Fabric"); window.setTimeout(() => document.getElementById("inventory-search")?.focus(), 50); }}><Search size={18} /></button><button className="topbar-avatar" aria-label={`${snapshot.user.name} account`} onClick={doSignOut}>{snapshot.user.name.split(" ").map((part) => part[0]).join("")}</button></div>
        </header>

        <main className="page-content">
          {activeSection === "Today's work" && <DashboardPage snapshot={snapshot} period={period} setPeriod={setPeriod} onNavigate={navigateTo} openModal={setModal} />}
          {activeSection === "Fabric" && <FabricPage snapshot={snapshot} search={search} setSearch={setSearch} openModal={setModal} transact={transact} />}
          {activeSection === "Leftovers" && <div className="page-stack"><PageHeading eyebrow="INVENTORY" title="Leftovers" description={screenHelp.Leftovers} /><LeftoversTab snapshot={snapshot} /></div>}
          {activeSection === "Trims & accessories" && <div className="page-stack"><PageHeading eyebrow="INVENTORY" title="Trims & accessories" description={screenHelp["Trims & accessories"]} /><TrimsAccessoriesTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Fabric checking" && <div className="page-stack"><PageHeading eyebrow="INVENTORY" title="Fabric checking" description={screenHelp["Fabric checking"]} actions={<Button className="button-primary" onClick={() => setModal("purchase")}><Plus size={16} /> Record purchase</Button>} /><FabricCheckingTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Suppliers" && <div className="page-stack"><PageHeading eyebrow="INVENTORY" title="Suppliers" description={screenHelp.Suppliers} /><SuppliersTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Lots & designs" && <LotsPage snapshot={snapshot} openModal={setModal} transact={transact} />}
          {activeSection === "Stage board" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 1" title="Stage board" description={screenHelp["Stage board"]} /><StageBoardTab snapshot={snapshot} /></div>}
          {activeSection === "Layering & cutting" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 2" title="Layering & cutting" description={screenHelp["Layering & cutting"]} /><LayeringCuttingTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Bundles" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 3" title="Bundles" description={screenHelp.Bundles} /><BundlesTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Daily log" && <DailyLogPage snapshot={snapshot} openModal={setModal} />}
          {activeSection === "Hold queue" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 5" title="Hold queue" description={screenHelp["Hold queue"]} /><HoldQueueTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Hemming" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 6" title="Hemming" description={screenHelp.Hemming} /><HemmingTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Final QC" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 7" title="Final QC" description={screenHelp["Final QC"]} /><FinalQcTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Rework" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 8" title="Rework" description={screenHelp.Rework} /><ReworkTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Ironing" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 9" title="Ironing" description={screenHelp.Ironing} /><IroningTab snapshot={snapshot} transact={transact} /></div>}
          {activeSection === "Tagging" && <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 10" title="Tagging" description={screenHelp.Tagging} /><TaggingTab snapshot={snapshot} transact={transact} onGoToLabels={(lotId) => { if (lotId) setLabelLotFilter(lotId); navigateTo("Dispatch & labels"); }} /></div>}
          {activeSection === "Dispatch & labels" && <DispatchPage snapshot={snapshot} openModal={setModal} initialLot={labelLotFilter} />}
          {activeSection === "Performance" && <PerformancePage snapshot={snapshot} period={period} setPeriod={setPeriod} />}
          {activeSection === "Reports" && <ReportsPage snapshot={snapshot} period={period} setPeriod={setPeriod} />}
          {activeSection === "Settings" && <SettingsPage snapshot={snapshot} onReset={() => { try { resetDemoData(); window.location.reload(); } catch (caught) { toast.error(caught instanceof Error ? caught.message : "Unable to reset the demo."); } }} installPrompt={installPrompt} showInstall={showInstall} />}
        </main>
      </div>
      {modal === "lot" ? (
        <WorkOrderDialog snapshot={snapshot} onClose={() => { setModal(null); setError(""); }} transact={transact} />
      ) : modal === "purchase" ? (
        <PurchaseDialog snapshot={snapshot} onClose={() => { setModal(null); setError(""); }} transact={transact} />
      ) : modal === "assignment" ? (
        <AssignmentDialog snapshot={snapshot} onClose={() => { setModal(null); setError(""); }} transact={transact} />
      ) : modal === "production" ? (
        <ProductionDialog snapshot={snapshot} onClose={() => { setModal(null); setError(""); }} transact={transact} />
      ) : (
        modal && <DemoModal key={modal} modal={modal} snapshot={snapshot} onClose={() => { setModal(null); setError(""); }} onSubmit={onSubmitModal} error={error} />
      )}
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function LoginScreen({ onSubmit, error, setError }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; error: string; setError: (message: string) => void }) {
  return (
    <main className="login-screen">
      <section className="login-left">
        <div className="login-brand brand-lockup"><div className="brand-mark"><Factory size={19} /></div><span>stitch<span className="brand-light">track</span><sup>®</sup></span></div>
        <div className="login-story"><span className="eyebrow"><span className="eyebrow-dot" /> MADE FOR THE MAKING</span><h1>Good work,<br /><em>in good order.</em></h1><p>One calm place to keep every roll, run and finished piece moving.</p><div className="login-note"><Sparkles size={17} /><span>Less chasing. More making.</span></div></div>
        <span className="login-footer">A little more flow on the factory floor.</span>
      </section>
      <section className="login-right"><form className="login-card" onSubmit={onSubmit}>
        <div className="login-card-heading"><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your studio</h2><p>Your next clear-headed workday starts here.</p></div>
        <label className="form-field"><span>Your username</span><input name="username" autoComplete="username" placeholder="e.g. owner" required onChange={() => setError("")} /></label>
        <label className="form-field"><span>Password</span><input name="password" autoComplete="current-password" type="password" placeholder="Enter your password" required onChange={() => setError("")} /></label>
        {error && <p className="form-error" role="alert"><AlertCircle size={15} />{error}</p>}
        <Button type="submit" className="login-submit">Sign in <ArrowRight size={16} /></Button>
        <div className="demo-login-note"><span className="demo-note-line" /><span>DEMO ACCOUNTS</span><span className="demo-note-line" /></div>
        <div className="demo-account-row"><div><strong>Owner</strong><span>Full studio access</span></div><code>owner / owner123</code></div>
        <div className="demo-account-row"><div><strong>Staff</strong><span>Your assigned work</span></div><code>staff / staff123</code></div>
        <p className="local-only-note"><span /> Demo workspace · data stays on this device</p>
      </form></section>
    </main>
  );
}

function PageHeading({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description?: string; actions?: ReactNode }) {
  return <div className="page-heading"><div className="heading-copy"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="heading-actions">{actions}</div>}</div>;
}

function PeriodPicker({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  return <div className="period-picker" aria-label="Date range">{periods.map((option) => <button key={option.days} onClick={() => onChange(option.days)} className={value === option.days ? "period-active" : ""}>{option.label}</button>)}</div>;
}

function DashboardPage({ snapshot, period, setPeriod, onNavigate, openModal }: { snapshot: DemoSnapshot; period: number; setPeriod: (days: number) => void; onNavigate: (section: Section) => void; openModal: (modal: ModalName) => void }) {
  const isOwner = snapshot.user.role === "owner";
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - period + 1);
  const dateIsIncluded = (date: string) => new Date(`${date}T00:00:00`).getTime() >= new Date(cutoff.toDateString()).getTime();
  const history = snapshot.productionHistory.filter((item) => dateIsIncluded(item.date));
  const totalStock = snapshot.fabrics.reduce((sum, item) => sum + item.stockMeters, 0);
  const activeLots = snapshot.lots.filter((lot) => lot.status === "In Progress" || lot.status === "In Layering" || lot.status === "In Cutting").length;
  const pendingWork = snapshot.assignments.reduce((sum, assignment) => sum + Math.max(0, assignment.quantityAssigned - snapshot.productionEntries.filter((entry) => entry.assignmentId === assignment.id).reduce((total, entry) => total + entry.piecesCompleted, 0)), 0);
  const dispatched = snapshot.pieces.filter((piece) => piece.status === "Dispatched" || piece.status === "Received" || piece.status === "Missing").length;
  const wastage = history.reduce((sum, item) => sum + item.wastage, 0);
  const revenue = (snapshot.revenueHistory ?? []).filter((item) => dateIsIncluded(item.date)).reduce((sum, item) => sum + item.amount, 0);
  const fabricUsage = snapshot.fabrics.map((fabric) => ({ name: fabric.type, value: Math.max(6, Math.round(snapshot.productionEntries.filter((entry) => snapshot.lots.find((lot) => lot.id === entry.lotId)?.fabricIssues.some((fi) => fi.fabricId === fabric.id)).reduce((sum, entry) => sum + entry.piecesCompleted, 0) || fabric.stockMeters / 12)) }));
  const usageByType = Object.values(fabricUsage.reduce<Record<string, { name: string; value: number }>>((result, item) => { const current = result[item.name]; if (current) current.value += item.value; else result[item.name] = { ...item }; return result; }, {}));
  const daily = Array.from({ length: Math.min(14, period) }, (_, index) => {
    const day = new Date(); day.setDate(day.getDate() - (Math.min(14, period) - index - 1)); const iso = day.toISOString().slice(0, 10);
    return { day: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(day), wastage: Math.round(history.filter((item) => item.date === iso).reduce((sum, item) => sum + item.wastage, 0) * 10) / 10, output: history.filter((item) => item.date === iso).reduce((sum, item) => sum + item.pieces, 0) };
  });
  const workerOutput = snapshot.workers.map((worker) => ({ name: worker.name.split(" ")[0] ?? worker.name, pieces: history.filter((item) => item.workerId === worker.id).reduce((sum, item) => sum + item.pieces, 0) })).sort((a, b) => b.pieces - a.pieces).slice(0, 5);
  const dispatchByStore = snapshot.stores.map((store) => ({ name: store.name, value: snapshot.challans.filter((challan) => challan.storeId === store.id).reduce((sum, challan) => sum + challan.serials.length, 0) })).filter((store) => store.value > 0);
  const lowStock = snapshot.fabrics.filter((fabric) => fabric.stockMeters < fabric.lowStockThreshold);
  const recentLots = snapshot.lots.filter((lot) => lot.status === "In Progress" || lot.status === "In Layering" || lot.status === "In Cutting" || lot.status === "Planned").slice(0, 4);
  const tasks = snapshot.assignments.filter((assignment) => assignment.workerId === snapshot.user.workerId);

  return <div className="page-stack dashboard-page">
    <PageHeading eyebrow="HOME" title="Today's work" description={screenHelp["Today's work"]} actions={<><div className="date-stamp"><CalendarDays size={15} />{new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}</div><Button variant="outline" className="button-muted" onClick={() => openModal("production")}><Plus size={16} /> Add production</Button></>} />
    <div className="dashboard-welcome"><div className="welcome-leaf"><Sparkles size={19} /></div><div><h2>Good {new Date().getHours() < 12 ? "morning" : "afternoon"}, {snapshot.user.name.split(" ")[0]} <span>✦</span></h2><p>{isOwner ? "Your workshop has a good rhythm today. Here's what is moving." : "Your own assigned work, right where you need it."}</p></div><div className="welcome-date"><span>THIS WEEK</span><strong>{activeLots} active runs</strong></div></div>
    <section className="kpi-grid" aria-label="Studio overview">
      <KpiCard icon={<Boxes size={17} />} label="Fabric in stock" value={`${compact(totalStock)} m`} note={`${snapshot.fabrics.length} fabrics · all in meters`} tone="green" trend="↑ 8.4%" />
      <KpiCard icon={<Layers3 size={17} />} label="Active lots" value={String(activeLots).padStart(2, "0")} note={`${snapshot.lots.filter((lot) => lot.status === "Planned").length} planned to begin`} tone="blue" trend="On track" />
      <KpiCard icon={<ClipboardCheck size={17} />} label="Pending work" value={compact(pendingWork)} note="pieces left on assignments" tone="amber" trend="In progress" />
      <KpiCard icon={<PackageCheck size={17} />} label="Pieces dispatched" value={String(dispatched).padStart(3, "0")} note="includes received & in transit" tone="violet" trend={`${snapshot.stores.length} stores`} />
      {isOwner && <KpiCard icon={<Wallet size={17} />} label="Studio revenue" value={money(revenue)} note={`last ${period} days · demo estimate`} tone="green" trend="↑ 12.2%" />}
      <KpiCard icon={<TrendingDown size={17} />} label="Fabric wastage" value={`${wastage.toFixed(1)} m`} note={`last ${period} days`} tone="rose" trend="Measured + estimated" />
    </section>

    <section className="analytics-grid">
      <div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">SHOP FLOOR PULSE</span><h3>Production &amp; wastage</h3></div><PeriodPicker value={period} onChange={setPeriod} /></div><div className="chart-legend"><span><i className="legend-dot legend-forest" />Pieces made</span><span><i className="legend-dot legend-sage" />Wastage (m)</span><span className="chart-note">A little over the last {period} days</span></div><div className="chart-wrap chart-wrap-tall"><ResponsiveContainer width="100%" height="100%"><AreaChart data={daily} margin={{ top: 10, right: 4, left: -18, bottom: 0 }}><defs><linearGradient id="piecesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.19} /><stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient><linearGradient id="wasteFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.17} /><stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--border)" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} dy={9} minTickGap={23} /><YAxis yAxisId="pieces" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><YAxis yAxisId="meters" orientation="right" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><Tooltip content={<ChartTip suffix=" pieces / meters" />} /><Area yAxisId="pieces" type="monotone" dataKey="output" name="Pieces made" stroke="var(--chart-1)" fill="url(#piecesFill)" strokeWidth={2.3} /><Area yAxisId="meters" type="monotone" dataKey="wastage" name="Wastage" stroke="var(--chart-2)" fill="url(#wasteFill)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div><div className="chart-footnote"><span><span className="footnote-green" />Numbers are a blend of real-time work and demo history</span><button onClick={() => onNavigate("Reports")}>See production report <ArrowRight size={14} /></button></div></div>
      <div className="panel chart-panel usage-panel"><div className="panel-heading"><div><span className="eyebrow">FABRIC MIX</span><h3>Usage by type</h3></div><button className="more-button" aria-label="Fabric usage details" onClick={() => onNavigate("Fabric")}><MoreHorizontal size={19} /></button></div><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={usageByType} dataKey="value" nameKey="name" innerRadius="65%" outerRadius="91%" paddingAngle={3} stroke="var(--card)" strokeWidth={3}>{usageByType.map((item, index) => <Cell key={item.name} fill={`var(--chart-${(index % 5) + 1})`} />)}</Pie><Tooltip content={<ChartTip suffix=" pcs used" />} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{compact(totalStock)}</strong><span>meters in stock</span></div></div><div className="usage-legend">{usageByType.slice(0, 4).map((item, index) => <span key={item.name}><i style={{ backgroundColor: `var(--chart-${(index % 5) + 1})` }} />{item.name}<small>{compact(item.value)} pcs</small></span>)}</div></div>
    </section>

    <section className="dashboard-lower-grid"><div className="panel"><div className="panel-heading"><div><span className="eyebrow">THE WORK IN MOTION</span><h3>{isOwner ? "Active work orders" : "Your assigned work"}</h3></div><button className="text-action" onClick={() => onNavigate("Lots & designs")}>All work orders <ArrowRight size={14} /></button></div><div className="work-order-list">{(isOwner ? recentLots : snapshot.lots).slice(0, 4).map((lot) => <LotRow key={lot.id} lot={lot} snapshot={snapshot} />)}{recentLots.length === 0 && <EmptyState title="A clear floor ahead" detail="No open work orders need attention." icon={<Shirt size={19} />} />}</div></div>
      <div className="panel"><div className="panel-heading"><div><span className="eyebrow">MATERIALS TO WATCH</span><h3>Stock watch</h3></div><button className="text-action" onClick={() => onNavigate("Fabric")}>View inventory <ArrowRight size={14} /></button></div><div className="stock-watch-list">{lowStock.length ? lowStock.slice(0, 4).map((fabric) => <div className="stock-watch-item" key={fabric.id}><div className="swatch" style={{ background: swatchColor(fabric.type) }} /><div className="stock-watch-name"><strong>{fabric.name}</strong><span>{fabric.type} · {fabric.color}</span></div><div className="stock-watch-amount"><strong>{Math.round(fabric.stockMeters)} m</strong><span>Low stock</span></div></div>) : <EmptyState title="Stock looks healthy" detail="All fabrics are above their minimum level." icon={<CheckCircle2 size={19} />} />}</div></div>
    </section>

    <section className="dashboard-bottom-grid"><div className="panel performance-mini"><div className="panel-heading"><div><span className="eyebrow">TEAM PULSE</span><h3>Pieces out today</h3></div><button className="more-button" onClick={() => onNavigate("Performance")} aria-label="Open team performance"><ArrowRight size={17} /></button></div><div className="mini-bars">{workerOutput.map((worker, index) => <div className="mini-bar-row" key={worker.name}><span>{worker.name}</span><div className="mini-bar-track"><i style={{ width: `${Math.min(100, (worker.pieces / (workerOutput[0]?.pieces || 1)) * 100)}%`, opacity: 1 - index * 0.1 }} /></div><strong>{worker.pieces}</strong></div>)}</div><button className="panel-bottom-link" onClick={() => onNavigate("Performance")}>Full team performance <ArrowRight size={14} /></button></div>
      <div className="panel recent-dispatch-panel"><div className="panel-heading"><div><span className="eyebrow">ON THE ROAD</span><h3>Recent dispatches</h3></div><button className="text-action" onClick={() => onNavigate("Dispatch & labels")}>See all <ArrowRight size={14} /></button></div><div className="dispatch-mini-list">{snapshot.challans.slice(0, 3).map((challan) => { const store = snapshot.stores.find((item) => item.id === challan.storeId); return <div className="dispatch-mini-row" key={challan.id}><div className="dispatch-icon"><Truck size={16} /></div><div><strong>{store?.name ?? "Store"}</strong><span>{challan.id} · {dateLabel(challan.date)}</span></div><div className="dispatch-mini-count"><strong>{challan.serials.length}</strong><span>pieces</span></div></div>; })}</div></div>
    </section>
    <div className="page-tail"><span>StitchTrack demo workspace</span><span>All quantities in meters · Currency in INR</span></div>
  </div>;
}

function KpiCard({ icon, label, value, note, tone, trend }: { icon: ReactNode; label: string; value: string; note: string; tone: string; trend: string }) {
  return <article className="kpi-card"><div className="kpi-top"><span className={`kpi-icon kpi-${tone}`}>{icon}</span><span className="kpi-trend">{trend}</span></div><span className="kpi-label">{label}</span><strong className="kpi-value">{value}</strong><span className="kpi-note">{note}</span></article>;
}

function ChartTip({ active, payload, label, suffix = "" }: { active?: boolean; payload?: { color?: string; name?: string; value?: number }[]; label?: string; suffix?: string }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((item) => <span key={item.name}><i style={{ background: item.color }} />{item.name}: {item.value?.toLocaleString("en-IN")}{suffix}</span>)}</div>;
}

function LotRow({ lot, snapshot }: { lot: Lot; snapshot: DemoSnapshot }) {
  const design = snapshot.designs.find((item) => item.id === lot.designId);
  const percent = lot.target ? Math.min(100, Math.round((lot.piecesCompleted / lot.target) * 100)) : 0;
  const assigned = snapshot.assignments.filter((item) => item.lotId === lot.id).length;
  return <div className="work-order-row"><div className="lot-symbol"><Shirt size={17} /></div><div className="lot-main"><div className="lot-title-row"><strong>{design?.name ?? "Design"}</strong><span className={`status-badge ${lot.status === "In Progress" ? "status-in-progress" : lot.status === "Planned" ? "status-planned" : lot.status === "Completed" ? "status-completed" : "status-closed"}`}>{lot.status}</span></div><span>{lot.id} <i /> Due {dateLabel(lot.dueDate)} <i /> {assigned} {assigned === 1 ? "assignment" : "assignments"}</span><div className="lot-progress"><i style={{ width: `${percent}%` }} /></div></div><div className="lot-count"><strong>{lot.piecesCompleted}<span>/{lot.target}</span></strong><small>pieces</small></div></div>;
}

function FabricPage({ snapshot, search, setSearch, openModal, transact }: { snapshot: DemoSnapshot; search: string; setSearch: (value: string) => void; openModal: (modal: ModalName) => void; transact: (action: () => unknown, message: string) => void }) {
  const isOwner = snapshot.user.role === "owner";
  const [fabricModal, setFabricModal] = useState<{ open: boolean; fabric: DemoSnapshot["fabrics"][number] | null }>({ open: false, fabric: null });
  const fabrics = snapshot.fabrics.filter((fabric) =>
    `${fabric.name} ${fabric.type} ${fabric.color} ${fabric.category} ${fabric.shade} ${fabric.pattern}`.toLowerCase().includes(search.toLowerCase()),
  );
  const totalStock = snapshot.fabrics.reduce((sum, fabric) => sum + fabric.stockMeters, 0);
  const totalValue = snapshot.fabrics.reduce((sum, fabric) => sum + fabric.stockMeters * (fabric.ratePerMeter ?? 0), 0);
  return <div className="page-stack">
    <PageHeading eyebrow="INVENTORY" title="Fabric" description={screenHelp.Fabric} actions={<>{isOwner && <Button variant="outline" className="button-muted" onClick={() => setFabricModal({ open: true, fabric: null })}><Plus size={16} /> Add fabric</Button>}{isOwner && <Button variant="outline" className="button-muted" onClick={() => openModal("opening")}><ClipboardCheck size={16} /> Opening stock</Button>}<Button className="button-primary" onClick={() => openModal(isOwner ? "purchase" : "issue")}><Plus size={16} />{isOwner ? "Record purchase" : "Issue fabric"}</Button></>} />
    <div className="inventory-summary"><div><span className="summary-icon"><Boxes size={18} /></span><span><small>TOTAL FABRIC ON HAND</small><strong>{compact(totalStock)} <i>meters</i></strong></span></div><span className="summary-separator" /><div><span className="summary-icon summary-icon-amber"><AlertCircle size={18} /></span><span><small>NEEDS A REORDER</small><strong>{snapshot.fabrics.filter((fabric) => fabric.stockMeters < fabric.lowStockThreshold).length} <i>fabrics below minimum</i></strong></span></div>{isOwner && <><span className="summary-separator" /><div><span className="summary-icon summary-icon-blue"><Wallet size={18} /></span><span><small>INVENTORY VALUE · EST.</small><strong>{money(totalValue)} <i>at current rates</i></strong></span></div></>}</div>
    <div className="panel fabric-table-panel"><div className="table-heading"><div><span className="eyebrow">FABRIC ROLLS</span><h3>Fabric stock <span className="count-pill">{fabrics.length} fabrics</span></h3></div><div className="table-tools"><label className="search-box"><Search size={15} /><input id="inventory-search" value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Search fabrics" /></label><button className="filter-button" onClick={() => toast.message("Showing all fabric types")}><Filter size={15} /> Filters</button></div></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>FABRIC</th><th>CATEGORY &amp; SPEC</th><th>SUPPLIER</th><th>ROLLS</th><th>IN STOCK</th>{isOwner && <th>RATE / M</th>}<th>STOCK LEVEL</th>{isOwner && <th></th>}</tr></thead><tbody>{fabrics.map((fabric) => { const supplier = snapshot.suppliers.find((item) => item.id === fabric.supplierId); const rolls = snapshot.rolls.filter((item) => item.fabricId === fabric.id); const low = fabric.stockMeters < fabric.lowStockThreshold; const percent = Math.min(100, Math.round((fabric.stockMeters / (fabric.lowStockThreshold * 2.5)) * 100)); return <tr key={fabric.id}><td><div className="fabric-cell"><div className="swatch swatch-large" style={{ background: swatchColor(fabric.type) }} /><div><strong>{fabric.name}</strong><span>{fabric.color} · {fabric.shade}</span></div></div></td><td><span className="table-main-text">{fabric.category}{fabric.pattern ? ` · ${fabric.pattern}` : ""}</span><span className="table-sub-text">{fabric.type} · {fabric.gsm} GSM</span></td><td><span className="table-main-text">{supplier ? `${supplier.code} · ${supplier.name}` : (isOwner ? "—" : "On file")}</span><span className="table-sub-text">{supplier?.city ?? ""}</span></td><td><strong className="table-main-text">{rolls.length}</strong><span className="table-sub-text">individual rolls</span></td><td><strong className={classNames("table-main-text", low && "low-stock-value")}>{fabric.stockMeters.toLocaleString("en-IN", { maximumFractionDigits: 1 })}<small> m</small></strong><span className="table-sub-text">min. {fabric.lowStockThreshold} m</span></td>{isOwner && <td><span className="table-main-text">{money(fabric.ratePerMeter ?? 0)}</span><span className="table-sub-text">per meter</span></td>}<td><div className="stock-level"><div className="level-track"><i className={low ? "level-low" : ""} style={{ width: `${percent}%` }} /></div><span className={low ? "stock-low-tag" : "stock-ok-tag"}>{low ? "Reorder" : "Healthy"}</span></div></td>{isOwner && <td><button className="text-action" onClick={() => setFabricModal({ open: true, fabric })}>Edit</button></td>}</tr>; })}</tbody></table></div>
      <div className="table-pagination"><span>Showing <strong>{fabrics.length}</strong> of {snapshot.fabrics.length} fabrics</span><div><button aria-label="Previous page" disabled><ChevronLeft size={16} /></button><button className="current-page">1</button><button aria-label="Next page" disabled><ChevronRight size={16} /></button></div></div>
    </div>
    <div className="inventory-lower-grid"><div className="panel roll-panel"><div className="panel-heading"><div><span className="eyebrow">ROLL BY ROLL</span><h3>Recently received</h3></div><button className="text-action" onClick={() => isOwner ? openModal("purchase") : openModal("issue")}>{isOwner ? "Add a purchase" : "Issue fabric"} <ArrowRight size={14} /></button></div><div className="roll-list">{snapshot.rolls.slice(0, 5).map((roll) => { const fabric = snapshot.fabrics.find((item) => item.id === roll.fabricId); return <div key={roll.id} className="roll-row"><div className="roll-barcode"><Package size={16} /></div><div className="roll-meta"><strong>{roll.id}</strong><span>{fabric?.name ?? "Fabric"} · {roll.invoiceNo}</span></div><div className="roll-meters"><strong>{roll.remainingMeters} m</strong><span>of {roll.originalMeters} m</span></div></div>; })}</div></div><div className="panel accessory-panel"><div className="panel-heading"><div><span className="eyebrow">THE FINISHING TOUCHES</span><h3>Accessories stock</h3></div><button className="more-button" aria-label="Accessory stock options" onClick={() => toast.info("Accessory counts are part of the seeded demo stock.")}><MoreHorizontal size={19} /></button></div><div className="accessory-grid">{snapshot.accessories.map((item) => <div className="accessory-item" key={item.id}><div className="accessory-icon"><Package size={15} /></div><div><strong>{item.name}</strong><span>{item.quantity.toLocaleString("en-IN")} {item.unit} <i>·</i> min {item.threshold}</span></div></div>)}</div></div></div>
    {fabricModal.open && (
      <FabricDialog snapshot={snapshot} fabric={fabricModal.fabric} onClose={() => setFabricModal({ open: false, fabric: null })} transact={transact} />
    )}
  </div>;
}

function LotsPage({ snapshot, openModal, transact }: { snapshot: DemoSnapshot; openModal: (modal: ModalName) => void; transact: (action: () => unknown, message: string) => void }) {
  const isOwner = snapshot.user.role === "owner";
  return <div className="page-stack"><PageHeading eyebrow="LOTS & DESIGNS" title="Lots & designs" description={screenHelp["Lots & designs"]} actions={<>{isOwner && <Button variant="outline" className="button-muted" onClick={() => openModal("assignment")}><Users size={16} /> Assign work</Button>}{isOwner && <Button className="button-primary" onClick={() => openModal("lot")}><Plus size={16} /> Create work order</Button>}</>} />
    <div className="lot-overview-strip">{(["Planned", "In Layering", "In Cutting", "In Progress", "Completed", "Closed"] as const).map((status) => <div key={status}><span className={`status-mark ${status.toLowerCase().replaceAll(" ", "-")}`} /><span>{status}</span><strong>{snapshot.lots.filter((lot) => lot.status === status).length.toString().padStart(2, "0")}</strong></div>)}</div>
    <div className="lot-card-grid">{snapshot.lots.map((lot, index) => { const design = snapshot.designs.find((item) => item.id === lot.designId); const fabric = snapshot.fabrics.find((item) => item.id === lot.fabricIssues[0]?.fabricId); const assignmentCount = snapshot.assignments.filter((item) => item.lotId === lot.id).length; const percent = lot.target ? Math.min(100, Math.round((lot.piecesCompleted / lot.target) * 100)) : 0; const assignedMeters = snapshot.assignments.filter((item) => item.lotId === lot.id).reduce((sum, item) => sum + item.metersGiven, 0); return <article className="lot-card" key={lot.id}><div className="lot-card-top"><div className={`design-art design-art-${index % 4}`}><Shirt size={25} strokeWidth={1.45} /><span>{design?.code ?? "STYLE"}</span></div><span className={`status-badge ${lotStatusBadgeClass(lot.status)}`}>{lot.status}</span></div><span className="eyebrow lot-code">{lot.id} · {design?.category ?? "Design"}</span><h3>{design?.name ?? "Design"}</h3><div className="lot-card-stats"><span><small>Target</small><strong>{lot.target}<i> pcs</i></strong></span><span><small>Issued</small><strong>{lot.issuedMeters}<i> m</i></strong></span><span><small>Due date</small><strong>{dateLabel(lot.dueDate)}</strong></span></div><div className="progress-label"><span>Production progress</span><strong>{percent}%</strong></div><div className="lot-progress lot-card-progress"><i style={{ width: `${percent}%` }} /></div><div className="lot-card-footer"><div className="assignment-avatars">{snapshot.assignments.filter((item) => item.lotId === lot.id).slice(0, 3).map((assignment) => { const worker = snapshot.workers.find((item) => item.id === assignment.workerId); return <span className="worker-chip" title={worker?.name} key={assignment.id}>{worker?.name.split(" ").map((part) => part[0]).join("")}</span>; })}<span className="assignment-count">{assignmentCount} assigned</span></div><span className="lot-fabric-name"><i className="swatch-dot" style={{ background: swatchColor(fabric?.type ?? "Cotton") }} />{fabric?.name ?? (lot.fabricIssues.length ? "Multiple" : "Unissued")}</span></div><div className="lot-actions">{isOwner && (lot.status === "Planned" || lot.status === "In Progress") && <button onClick={() => openModal("assignment")}><Users size={14} /> Assign</button>}{isOwner && lot.status === "In Progress" && snapshot.garments.some((g) => g.lotId === lot.id) && snapshot.garments.filter((g) => g.lotId === lot.id).every((g) => g.stage === "Finished") && <button onClick={() => { try { const count = completeLot(lot.id); toast.success(`Lot completed · ${count} finished pieces`); window.location.reload(); } catch (caught) { toast.error(caught instanceof Error ? caught.message : "Could not complete lot."); } }}><Check size={14} /> Complete</button>}{isOwner && lot.status === "Completed" && <button onClick={() => transact(() => closeLot(lot.id), "Lot closed and locked")}><CheckCircle2 size={14} /> Close lot</button>}{isOwner && lot.status === "Closed" && <button onClick={() => transact(() => unlockClosedLot(lot.id), "Lot unlocked with owner approval")}><RefreshCcw size={14} /> Unlock with approval</button>}<span className="lot-meter-note">{assignedMeters} of {lot.issuedMeters} m assigned</span></div></article>; })}</div>
    <DesignLibraryPanel snapshot={snapshot} transact={transact} />
  </div>;
}

function DailyLogPage({ snapshot, openModal }: { snapshot: DemoSnapshot; openModal: (modal: ModalName) => void }) {
  const entries = snapshot.productionEntries;
  const ownAssignments = snapshot.assignments;
  const totals = entries.reduce((result, entry) => ({ pieces: result.pieces + entry.piecesCompleted, defects: result.defects + entry.defects, wastage: result.wastage + entry.wastageMeters, returned: result.returned + entry.returnedMeters }), { pieces: 0, defects: 0, wastage: 0, returned: 0 });
  return <div className="page-stack"><PageHeading eyebrow="PRODUCTION · 4" title="Daily log" description={screenHelp["Daily log"]} actions={<Button className="button-primary" onClick={() => openModal("production")}><Plus size={16} /> Record production</Button>} />
    <div className="production-summary-grid"><div className="production-summary-card summary-forest"><span className="production-summary-icon"><Shirt size={19} /></span><span>PIECES COMPLETED</span><strong>{totals.pieces.toLocaleString("en-IN")}</strong><small>{snapshot.lots.filter((lot) => lot.status === "In Progress").length} active work orders</small><div className="summary-sparkline"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div><div className="production-summary-card"><span className="production-summary-icon"><TrendingDown size={19} /></span><span>FABRIC WASTAGE</span><strong>{totals.wastage.toFixed(1)} <i>m</i></strong><small>measured and estimated</small><div className="summary-meter-track"><i style={{ width: `${Math.min(100, totals.wastage * 5)}%` }} /></div></div><div className="production-summary-card"><span className="production-summary-icon"><AlertCircle size={19} /></span><span>DEFECTIVE PIECES</span><strong>{totals.defects}</strong><small>{totals.pieces ? ((totals.defects / totals.pieces) * 100).toFixed(1) : "0.0"}% defect rate this period</small><div className="defect-summary-badge"><CheckCircle2 size={13} /> Quality tracked</div></div><div className="production-summary-card"><span className="production-summary-icon"><PackageCheck size={19} /></span><span>METERS RETURNED</span><strong>{totals.returned.toFixed(1)} <i>m</i></strong><small>added to leftover stock</small><div className="return-summary-badge"><ArrowDownRight size={13} /> Better yield</div></div></div>
    <div className="panel production-entry-panel"><div className="table-heading"><div><span className="eyebrow">SHIFT-BY-SHIFT RECORD</span><h3>Production entries <span className="count-pill">{entries.length} records</span></h3></div><div className="table-tools"><button className="filter-button" onClick={() => toast.info("Showing your available demo records.")}><Filter size={15} /> Filters</button><Button variant="outline" className="button-muted small-outline" onClick={() => openModal("issue")}><Boxes size={15} /> Issue fabric</Button></div></div>
      <div className="table-scroll"><table className="data-table production-table"><thead><tr><th>WORKER &amp; ORDER</th><th>DATE</th><th>PIECES / DEFECTS</th><th>WASTAGE</th><th>RETURNED</th><th>METERS IN BALANCE</th><th>NOTES</th></tr></thead><tbody>{entries.map((entry) => { const assignment = snapshot.assignments.find((item) => item.id === entry.assignmentId); const worker = snapshot.workers.find((item) => item.id === entry.workerId); const lot = snapshot.lots.find((item) => item.id === entry.lotId); const design = snapshot.designs.find((item) => item.id === lot?.designId); const consumption = design?.consumption ?? 0; const used = entry.piecesCompleted * consumption; const issued = assignment?.metersGiven ?? 0; const unaccounted = Math.max(0, issued - used - entry.wastageMeters - entry.returnedMeters); const overage = used + entry.wastageMeters + entry.returnedMeters - issued; const attention = unaccounted > 2 || overage > 2; return <tr key={entry.id}><td><div className="worker-entry-cell"><span className="worker-chip worker-chip-large">{worker?.name.split(" ").map((part) => part[0]).join("")}</span><div><strong>{worker?.name ?? "Team"}</strong><span>{lot?.id} · {design?.name ?? "Design"}</span></div></div></td><td>{dateLabel(entry.date)}</td><td><strong>{entry.piecesCompleted}</strong> <span className="muted-table">pcs</span>{entry.defects > 0 && <span className="defect-badge">{entry.defects} defect{entry.defects > 1 ? "s" : ""}</span>}</td><td><strong>{entry.wastageMeters.toFixed(1)} m</strong><span className="table-sub-text">{entry.wastageTag}</span></td><td><strong>{entry.returnedMeters.toFixed(1)} m</strong></td><td><span className={classNames("balance-chip", attention && "balance-alert")}>{attention ? `${unaccounted > 2 ? unaccounted.toFixed(1) : overage.toFixed(1)} m to review` : "Balanced"}</span></td><td><span className="notes-cell">{entry.notes || "—"}</span></td></tr>; })}</tbody></table></div><div className="balance-note"><AlertCircle size={15} /><span>Balance compares meters issued with standard consumption + measured wastage + returned meters. A variance over 2 m is highlighted for review.</span></div></div>
    <div className="panel assignment-list-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR CURRENTLY ASSIGNED WORK</span><h3>{snapshot.user.role === "owner" ? "Team assignments" : "My assignments"}</h3></div><span className="count-pill">{ownAssignments.length} assignments</span></div><div className="assignment-row-list">{ownAssignments.map((assignment) => { const worker = snapshot.workers.find((item) => item.id === assignment.workerId); const lot = snapshot.lots.find((item) => item.id === assignment.lotId); const design = snapshot.designs.find((item) => item.id === lot?.designId); const done = entries.filter((entry) => entry.assignmentId === assignment.id).reduce((sum, entry) => sum + entry.piecesCompleted, 0); return <div className="assignment-row" key={assignment.id}><div className="worker-chip worker-chip-large">{worker?.name.split(" ").map((part) => part[0]).join("")}</div><div className="assignment-worker"><strong>{worker?.name ?? "Team member"}</strong><span>{worker?.skill ?? "Production"} · {lot?.id}</span></div><div className="assignment-design"><span>{design?.name ?? "Design"}</span><span>{assignment.quantityAssigned} pcs assigned</span></div><div className="assignment-meters"><strong>{assignment.metersGiven} m</strong><span>fabric allocated</span></div><div className="assignment-progress"><div className="mini-bar-track"><i style={{ width: `${Math.min(100, done / Math.max(1, assignment.quantityAssigned) * 100)}%` }} /></div><span>{done}/{assignment.quantityAssigned}</span></div><button className="icon-button assignment-add-button" aria-label={`Add production for ${worker?.name ?? "assignment"}`} onClick={() => openModal("production")}><Plus size={16} /></button></div>; })}</div></div>
  </div>;
}

function PerformancePage({ snapshot, period, setPeriod }: { snapshot: DemoSnapshot; period: number; setPeriod: (value: number) => void }) {
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - period + 1);
  const dates = snapshot.productionHistory.filter((entry) => new Date(`${entry.date}T00:00:00`) >= new Date(cutoff.toDateString()));
  const performance = snapshot.workers.map((worker) => { const entries = snapshot.productionEntries.filter((entry) => entry.workerId === worker.id); const history = dates.filter((entry) => entry.workerId === worker.id); const pieces = entries.reduce((sum, entry) => sum + entry.piecesCompleted, 0); const defects = entries.reduce((sum, entry) => sum + entry.defects, 0); const wastage = entries.reduce((sum, entry) => sum + entry.wastageMeters, 0); const daysOnTime = snapshot.assignments.filter((assignment) => assignment.workerId === worker.id).filter((assignment) => new Date(`${assignment.dueDate}T00:00:00`) >= new Date(`${assignment.assignedAt}T00:00:00`)).length; const score = Math.max(0, Math.round(100 - (pieces ? defects / pieces * 180 : 0) - (wastage ? wastage * 2 : 0))); return { worker, pieces, defects, wastage, history, onTime: Math.min(100, Math.round(daysOnTime / Math.max(1, snapshot.assignments.filter((assignment) => assignment.workerId === worker.id).length) * 100)), score, rating: score >= 83 ? "Good" : score >= 68 ? "Average" : "Needs attention" }; }).sort((a, b) => b.score - a.score);
  const overall = performance.reduce((sum, row) => sum + row.pieces, 0);
  const needsAttention = performance.filter((row) => row.rating === "Needs attention").length;
  const leaderboard = performance.slice(0, 5).map((row, index) => ({ name: row.worker.name.split(" ")[0] ?? "Worker", pieces: row.pieces, rank: index + 1 }));
  const trend = Array.from({ length: Math.min(14, period) }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (Math.min(14, period) - index - 1)); const key = date.toISOString().slice(0, 10); const item: Record<string, string | number> = { date: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(date) }; performance.slice(0, 4).forEach(({ worker }) => { item[worker.name.split(" ")[0] ?? worker.id] = dates.filter((entry) => entry.workerId === worker.id && entry.date === key).reduce((sum, entry) => sum + entry.wastage, 0); }); return item; });
  const palette = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
  return <div className="page-stack"><PageHeading eyebrow="OFFICE" title="Performance" description={screenHelp.Performance} actions={<PeriodPicker value={period} onChange={setPeriod} />} />
    <div className="performance-summary-grid"><div className="performance-summary panel"><span className="summary-icon"><Users size={18} /></span><small>PIECES RECORDED</small><strong>{overall.toLocaleString("en-IN")}</strong><span>in the last {period} days</span></div><div className="performance-summary panel"><span className="summary-icon summary-icon-blue"><Activity size={18} /></span><small>TEAM DEFECT RATE</small><strong>{overall ? ((performance.reduce((sum, item) => sum + item.defects, 0) / overall) * 100).toFixed(1) : "0.0"}<i>%</i></strong><span>all recorded production</span></div><div className="performance-summary panel"><span className="summary-icon summary-icon-amber"><Clock3 size={18} /></span><small>ON-TIME FINISHES</small><strong>{performance.length ? Math.round(performance.reduce((sum, item) => sum + item.onTime, 0) / performance.length) : 0}<i>%</i></strong><span>across active assignments</span></div><div className="performance-summary panel"><span className="summary-icon summary-icon-rose"><AlertCircle size={18} /></span><small>NEEDS A CHECK-IN</small><strong>{needsAttention.toString().padStart(2, "0")}</strong><span>people to follow up with</span></div></div>
    <section className="analytics-grid performance-charts"><div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">A LITTLE EVERY DAY</span><h3>Wastage trend by worker</h3></div></div><div className="chart-legend">{performance.slice(0, 4).map((item, index) => <span key={item.worker.id}><i className="legend-dot" style={{ background: palette[index % palette.length] }} />{item.worker.name.split(" ")[0]}</span>)}</div><div className="chart-wrap chart-wrap-mid"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 10, right: 4, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--border)" /><XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} minTickGap={22} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><Tooltip content={<ChartTip suffix=" m" />} />{performance.slice(0, 4).map((item, index) => <Area key={item.worker.id} type="monotone" dataKey={item.worker.name.split(" ")[0] ?? item.worker.id} stroke={palette[index % palette.length]} fill="transparent" strokeWidth={2} />)}</AreaChart></ResponsiveContainer></div></div><div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">MADE WITH CARE</span><h3>Output leaderboard</h3></div><span className="count-pill">Top {leaderboard.length}</span></div><div className="leaderboard-list">{leaderboard.map((row) => <div className="leaderboard-row" key={row.name}><span className={`rank-badge ${row.rank === 1 ? "rank-gold" : ""}`}>{String(row.rank).padStart(2, "0")}</span><span className="leader-name">{row.name}</span><div className="mini-bar-track"><i style={{ width: `${Math.min(100, row.pieces / (leaderboard[0]?.pieces || 1) * 100)}%` }} /></div><strong>{row.pieces}</strong></div>)}</div><div className="leaderboard-caption"><Sparkles size={14} />Measured by pieces logged in the last {period} days</div></div></section>
    <div className="panel performance-table-panel"><div className="table-heading"><div><span className="eyebrow">A CLEAR-EYED LOOK AT THE WORK</span><h3>Worker performance <span className="count-pill">{performance.length} team members</span></h3></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>TEAM MEMBER</th><th>PIECES</th><th>WASTAGE %</th><th>DEFECT RATE</th><th>ON TIME</th>{snapshot.user.role === "owner" && <th>LOSS VALUE</th>}<th>RATING</th></tr></thead><tbody>{performance.map((row) => <tr key={row.worker.id}><td><div className="worker-entry-cell"><span className="worker-chip worker-chip-large">{row.worker.name.split(" ").map((part) => part[0]).join("")}</span><div><strong>{row.worker.name}</strong><span>{row.worker.skill}</span></div></div></td><td><strong>{row.pieces}</strong> <span className="muted-table">pcs</span></td><td>{row.pieces ? ((row.wastage / row.pieces) * 100).toFixed(2) : "0.00"}%</td><td>{row.pieces ? ((row.defects / row.pieces) * 100).toFixed(1) : "0.0"}%</td><td><span className="on-time-value"><Check size={13} />{row.onTime}%</span></td>{snapshot.user.role === "owner" && <td><strong>{money(row.worker.lossValue ?? 0)}</strong></td>}<td><span className={`rating-badge ${row.rating === "Good" ? "rating-good" : row.rating === "Average" ? "rating-average" : "rating-attention"}`}><i />{row.rating}</span></td></tr>)}</tbody></table></div></div>
  </div>;
}

function DispatchPage({ snapshot, openModal, initialLot }: { snapshot: DemoSnapshot; openModal: (modal: ModalName) => void; initialLot?: string }) {
  const isOwner = snapshot.user.role === "owner";
  const [labelLimit, setLabelLimit] = useState("24");
  const [labelLot, setLabelLot] = useState(initialLot || "all");
  const allPieces = snapshot.pieces;
  const piecesForLabel = [...allPieces].reverse().filter((piece) => piece.status === "In Stock" && (labelLot === "all" || piece.lotId === labelLot)).slice(0, Number(labelLimit));
  const openLabelPrint = () => { setSectionToLabels(); window.setTimeout(() => window.print(), 250); };
  const setSectionToLabels = () => { const section = document.getElementById("print-labels"); if (!section) toast.info("Your label sheet is ready in the Barcode labels section below."); };
  const sent = snapshot.challans.reduce((sum, challan) => sum + challan.serials.length, 0);
  const received = snapshot.challans.reduce((sum, challan) => sum + challan.receivedSerials.length, 0);
  const missing = snapshot.challans.flatMap((challan) => challan.serials.filter((serial) => !challan.receivedSerials.includes(serial)));
  return <div className="page-stack dispatch-page"><PageHeading eyebrow="FULFILMENT · DISPATCH" title="Every piece, accounted for." description="From a crisp label at the table to a clear receipt at the store." actions={<Button className="button-primary" onClick={() => openModal("dispatch")}><Plus size={16} /> New dispatch</Button>} />
    <div className="dispatch-overview-strip"><div><span className="dispatch-overview-icon"><Truck size={18} /></span><span><small>PIECES SENT</small><strong>{sent.toLocaleString("en-IN")}</strong></span></div><div><span className="dispatch-overview-icon dispatch-received"><CheckCircle2 size={18} /></span><span><small>RECEIVED</small><strong>{received.toLocaleString("en-IN")}</strong></span></div><div><span className="dispatch-overview-icon dispatch-missing"><AlertCircle size={18} /></span><span><small>NEEDS RECONCILING</small><strong>{missing.length.toLocaleString("en-IN")}</strong></span></div><div className="dispatch-overview-meta"><span className="status-dot" />{snapshot.stores.length} partner stores</div></div>
    <section className="dispatch-grid"><div className="panel dispatch-challan-panel"><div className="panel-heading"><div><span className="eyebrow">PAPER TRAIL · CHALLANS</span><h3>Dispatch history <span className="count-pill">{snapshot.challans.length} challans</span></h3></div><button className="filter-button" onClick={() => toast.info("Showing all dispatches.")}><Filter size={15} /> Filter</button></div><div className="challan-list">{snapshot.challans.map((challan) => { const store = snapshot.stores.find((item) => item.id === challan.storeId); const receipt = challan.receivedSerials.length; const pending = challan.serials.length - receipt; return <article className="challan-card" key={challan.id}><div className="challan-card-header"><div className="challan-icon"><Truck size={18} /></div><div className="challan-store"><strong>{store?.name ?? "Store"}</strong><span>{store?.city ?? ""} · {store?.contact ?? ""}</span></div><span className="challan-id">{challan.id}</span></div><div className="challan-card-stats"><span><small>SENT</small><strong>{challan.serials.length}</strong></span><span><small>RECEIVED</small><strong className="green-text">{receipt}</strong></span><span><small>MISSING</small><strong className={pending ? "rose-text" : ""}>{pending}</strong></span><span><small>DISPATCHED</small><strong>{dateLabel(challan.date)}</strong></span></div><div className="challan-progress"><span style={{ width: `${challan.serials.length ? receipt / challan.serials.length * 100 : 0}%` }} /><i /></div><div className="challan-footer"><span className={pending ? "receipt-pending" : "receipt-done"}><i />{pending ? `${pending} pieces still need a receipt` : "All pieces received"}</span><div><button onClick={() => { setCopiedList(challan.serials); toast.success("Packing list copied to the on-screen list."); }}><ClipboardList size={14} />Packing list</button>{isOwner && pending > 0 && <button className="reconcile-action" onClick={() => openModal("reconcile")}><ScanLine size={14} />Reconcile</button>}</div></div></article>; })}{snapshot.challans.length === 0 && <EmptyState title="No dispatches yet" detail="Your first outgoing pieces will appear here." icon={<Truck size={18} />} />}</div></div>
      <div className="dispatch-side-stack"><div className="panel reconcile-panel"><div className="panel-heading"><div><span className="eyebrow">RECEIPT RECONCILIATION</span><h3>Sent vs. received</h3></div><div className="reconcile-ring"><span>{sent ? Math.round(received / sent * 100) : 0}%</span></div></div><p className="reconcile-copy">Each piece has its own serial, so missing items are easy to find and follow up on.</p><div className="reconcile-bar"><i style={{ width: `${sent ? received / sent * 100 : 0}%` }} /></div><div className="reconcile-labels"><span><i />{received} received</span><span className="missing-label"><i />{missing.length} missing</span></div>{missing.length > 0 && <div className="missing-list-card"><div><AlertCircle size={15} /><strong>Missing serials</strong><span>{missing.length} pieces</span></div><p>{missing.slice(0, 6).join(" · ")}{missing.length > 6 && " · …"}</p>{isOwner && <button onClick={() => openModal("reconcile")}>Scan a receipt <ArrowRight size={14} /></button>}</div>}</div>
      <div className="panel stores-panel"><div className="panel-heading"><div><span className="eyebrow">RETAIL PARTNERS</span><h3>Stores we work with</h3></div><span className="count-pill">{snapshot.stores.length}</span></div><div className="store-list">{snapshot.stores.map((store, index) => <div className="store-row" key={store.id}><span className={`store-monogram store-monogram-${index % 4}`}>{store.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span><strong>{store.name}</strong><small>{store.city}</small></span><span className="store-contact">{store.contact}</span></div>)}</div></div></div></section>
    <section className="panel label-maker-panel"><div className="panel-heading"><div><span className="eyebrow">READY FOR THE LABEL PRINTER</span><h3>Barcode labels <span className="count-pill">CODE 128</span></h3></div><div className="label-controls"><label>Work order<select value={labelLot} onChange={(event) => setLabelLot(event.currentTarget.value)}><option value="all">All available pieces</option>{snapshot.lots.map((lot) => <option value={lot.id} key={lot.id}>{lot.id}</option>)}</select></label><label>Labels<select value={labelLimit} onChange={(event) => setLabelLimit(event.currentTarget.value)}><option value="12">12 labels</option><option value="24">24 labels</option><option value="48">48 labels</option></select></label><Button variant="outline" className="button-muted" onClick={() => window.print()}><Printer size={15} /> Print labels</Button></div></div><div className="print-label-grid" id="print-labels">{piecesForLabel.map((piece) => <BarcodeLabel key={piece.serial} piece={piece} snapshot={snapshot} />)}{piecesForLabel.length === 0 && <p className="empty-labels">No available pieces match this work order yet. Tag finished garments to create serialized labels.</p>}</div><div className="label-panel-footer"><span><Printer size={14} />Print-friendly · Label sheet preview · showing {piecesForLabel.length} of {piecesForLabel.length} selected</span><span>Each finished piece has its own unique serial</span></div></section>
    <div className="dispatch-bottom-note"><div className="dispatch-note-icon"><ScanLine size={18} /></div><span><strong>Scanning is ready when you are.</strong><small>A USB or Bluetooth scanner works like a keyboard. Focus the serial field when creating a dispatch or reconciling receipts.</small></span><ArrowRight size={16} /></div>
  </div>;
}

const setCopiedList = (_serials: string[]) => undefined;

function BarcodeLabel({ piece, snapshot }: { piece: DemoSnapshot["pieces"][number]; snapshot: DemoSnapshot }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const design = snapshot.designs.find((item) => item.id === piece.designId);
  useEffect(() => {
    let active = true;
    void import("jsbarcode").then(({ default: JsBarcode }) => {
      if (active && svgRef.current) JsBarcode(svgRef.current, piece.serial, { format: "CODE128", width: 1.25, height: 33, margin: 0, displayValue: false, lineColor: "#233b30" });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [piece.serial]);
  return <div className="barcode-label"><span className="barcode-label-brand">STITCHTRACK <small>MERIDIAN STUDIO</small></span><svg ref={svgRef} aria-label={`Barcode ${piece.serial}`} /><strong>{piece.serial}</strong><span>{design?.name ?? "Finished style"} <i>·</i> Size {piece.size}</span></div>;
}

function ReportsPage({ snapshot, period, setPeriod }: { snapshot: DemoSnapshot; period: number; setPeriod: (value: number) => void }) {
  const [exporting, setExporting] = useState("");
  const reports = [
    { title: "Purchases", subtitle: "Invoices, suppliers & meterage", icon: Package, rows: snapshot.purchases.map((purchase) => ({ Date: purchase.date, Invoice: purchase.invoiceNo, Fabric: snapshot.fabrics.find((fabric) => fabric.id === purchase.fabricId)?.name, Supplier: snapshot.suppliers.find((supplier) => supplier.id === purchase.supplierId)?.name, "Meters purchased": purchase.meters, "Total INR": purchase.amount })) },
    { title: "Stock on hand", subtitle: "Roll-by-roll fabric position", icon: Boxes, rows: snapshot.fabrics.flatMap((fabric) => snapshot.rolls.filter((roll) => roll.fabricId === fabric.id).map((roll) => ({ Fabric: fabric.name, Type: fabric.type, Colour: fabric.color, "Thana ID": roll.id, "Invoice no.": roll.invoiceNo, "Original meters": roll.originalMeters, "Remaining meters": roll.remainingMeters, "Colour check": roll.colorCheck.result, "Fabric check": roll.fabricCheck.result, Usable: isRollUsable(roll) ? "Yes" : "No", "Rate per meter INR": fabric.ratePerMeter }))) },
    { title: "Incoming inspection", subtitle: "Thana colour & fabric checks", icon: ClipboardCheck, rows: snapshot.rolls.filter((roll) => roll.invoiceNo !== "OPENING").map((roll) => ({ Invoice: roll.invoiceNo, Supplier: snapshot.suppliers.find((s) => s.id === roll.supplierId)?.name ?? roll.supplierId, "Thana ID": roll.id, Fabric: snapshot.fabrics.find((f) => f.id === roll.fabricId)?.name ?? roll.fabricId, Meters: roll.originalMeters, "Colour check": roll.colorCheck.result, "Fabric check": roll.fabricCheck.result, Reason: roll.fabricCheck.reason ?? "", Confirmed: roll.confirmedAt ? "Yes" : "No", Usable: isRollUsable(roll) ? "Yes" : "No" })) },
    { title: "Fabric consumption", subtitle: "Meters issued against work orders", icon: Layers3, rows: snapshot.lots.map((lot) => ({ "Work order": lot.id, Design: snapshot.designs.find((design) => design.id === lot.designId)?.name, Fabric: lot.fabricIssues.map((fi) => snapshot.fabrics.find((fabric) => fabric.id === fi.fabricId)?.name).filter(Boolean).join(", "), "Meters issued": lot.issuedMeters, "Target pieces": lot.target, "Pieces completed": lot.piecesCompleted, Status: lot.status })) },
    { title: "Wastage", subtitle: "Tagged actual loss by assignment", icon: TrendingDown, rows: snapshot.productionEntries.map((entry) => { const lot = snapshot.lots.find((l) => l.id === entry.lotId); const totalIssued = lot?.fabricIssues.reduce((s, fi) => s + fi.meters, 0) ?? 0; const weightedRate = totalIssued > 0 && lot ? lot.fabricIssues.reduce((s, fi) => s + fi.meters * (snapshot.fabrics.find((f) => f.id === fi.fabricId)?.ratePerMeter ?? 0), 0) / totalIssued : 0; return { Date: entry.date, Worker: snapshot.workers.find((worker) => worker.id === entry.workerId)?.name, "Work order": entry.lotId, "Wastage meters": entry.wastageMeters, "Wastage tag": entry.wastageTag, "Defect reason": entry.defectReason, "Loss value INR": Math.round(entry.wastageMeters * weightedRate * 100) / 100 }; }) },
    { title: "Worker performance", subtitle: "Output, quality & loss value", icon: Users, rows: snapshot.workers.map((worker) => { const entries = snapshot.productionEntries.filter((entry) => entry.workerId === worker.id); return { Worker: worker.name, Skill: worker.skill, "Pieces produced": entries.reduce((sum, entry) => sum + entry.piecesCompleted, 0), Defects: entries.reduce((sum, entry) => sum + entry.defects, 0), "Wastage meters": entries.reduce((sum, entry) => sum + entry.wastageMeters, 0), "Total loss INR": worker.lossValue }; }) },
    { title: "Production", subtitle: "Shift entries, defects & returns", icon: ClipboardList, rows: snapshot.productionEntries.map((entry) => ({ Date: entry.date, Worker: snapshot.workers.find((worker) => worker.id === entry.workerId)?.name, "Work order": entry.lotId, "Pieces completed": entry.piecesCompleted, Defects: entry.defects, "Wastage meters": entry.wastageMeters, Tag: entry.wastageTag, "Returned meters": entry.returnedMeters, "Defect reason": entry.defectReason, Notes: entry.notes })) },
    { title: "Dispatch", subtitle: "Challans, stores & piece counts", icon: Truck, rows: snapshot.challans.map((challan) => ({ Date: challan.date, Challan: challan.id, Store: snapshot.stores.find((store) => store.id === challan.storeId)?.name, "Pieces sent": challan.serials.length, "Pieces received": challan.receivedSerials.length, Missing: challan.serials.length - challan.receivedSerials.length, Serials: challan.serials.join(", ") })) },
    { title: "Store reconciliation", subtitle: "Exact received & missing serials", icon: ClipboardCheck, rows: snapshot.challans.map((challan) => ({ Date: challan.date, Challan: challan.id, Store: snapshot.stores.find((store) => store.id === challan.storeId)?.name, Sent: challan.serials.length, Received: challan.receivedSerials.length, Missing: challan.serials.length - challan.receivedSerials.length, "Missing serials": challan.serials.filter((serial) => !challan.receivedSerials.includes(serial)).join(", ") })) },
    { title: "Accessory usage", subtitle: "Receipts & hemming deductions", icon: Package, rows: snapshot.accessoryTransactions.map((tx) => ({ Date: tx.date, Accessory: snapshot.accessories.find((a) => a.id === tx.accessoryId)?.name ?? tx.accessoryId, Type: tx.type, Quantity: tx.quantity, "Work order": tx.lotId ?? "", Invoice: tx.invoiceNo ?? "", Note: tx.note ?? "" })) },
    { title: "Final QC", subtitle: "QC attempts, reasons & rework counts", icon: ClipboardCheck, rows: snapshot.qcAttempts.map((q) => ({ Date: q.date, Garment: q.garmentId, "Work order": q.lotId, Inspector: snapshot.workers.find((w) => w.id === q.inspectorId)?.name ?? q.inspectorId, Result: q.result, Reasons: q.reasons ?? "", "Return to": q.returnTo ?? "", "Rework count": snapshot.garments.find((g) => g.id === q.garmentId)?.reworkCount ?? 0 })) },
  ];
  const exportReport = async (title: string, rows: Record<string, unknown>[]) => {
    setExporting(title);
    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Note: "No records are available in this demo yet." }]);
      worksheet["!cols"] = Object.keys(rows[0] ?? { Note: "No records" }).map((key) => ({ wch: Math.max(14, Math.min(30, key.length + 4)) }));
      XLSX.utils.book_append_sheet(workbook, worksheet, title.slice(0, 31));
      XLSX.writeFile(workbook, `stitchtrack-${title.toLowerCase().replaceAll(" ", "-")}.xlsx`);
      toast.success(`${title} workbook downloaded`);
    } catch {
      toast.error("This workbook could not be downloaded. Please try again.");
    } finally { setExporting(""); }
  };
  return <div className="page-stack"><PageHeading eyebrow="OFFICE" title="Reports" description={screenHelp.Reports} actions={<PeriodPicker value={period} onChange={setPeriod} />} />
    <div className="reports-note"><div className="reports-note-icon"><FileSpreadsheet size={18} /></div><span><strong>Made for a real spreadsheet.</strong><small>Every workbook is prepared in your browser and saved directly to your device.</small></span><span className="local-tag"><i /> LOCAL EXPORT</span></div>
    <div className="reports-grid">{reports.map((report) => { const Icon = report.icon; return <article className="report-card" key={report.title}><div className="report-card-top"><span className="report-icon"><Icon size={18} /></span><span className="report-record-count">{report.rows.length.toLocaleString("en-IN")} rows</span></div><h3>{report.title}</h3><p>{report.subtitle}</p><div className="report-card-footer"><span>Excel workbook · .xlsx</span><Button variant="outline" className="button-muted export-button" disabled={exporting === report.title} onClick={() => void exportReport(report.title, report.rows)}>{exporting === report.title ? <RefreshCcw size={14} className="spin-icon" /> : <Download size={14} />}{exporting === report.title ? "Preparing" : "Export .xlsx"}</Button></div></article>; })}</div>
    <div className="panel report-footnote"><FileSpreadsheet size={17} /><span>Purchases, stock and worker loss figures include rates and INR values for the owner. Staff access is scoped to their assigned production work.</span></div>
  </div>;
}

function SettingsPage({ snapshot, onReset, installPrompt, showInstall }: { snapshot: DemoSnapshot; onReset: () => void; installPrompt: BeforeInstallPromptEvent | null; showInstall: () => void }) {
  return <div className="page-stack"><PageHeading eyebrow="OFFICE" title="Settings" description={screenHelp.Settings} />
    <div className="settings-layout"><div className="settings-main"><section className="panel settings-profile"><div className="settings-section-heading"><span className="settings-icon"><Users size={18} /></span><div><h3>Who’s here today</h3><p>Your local demo account and access level.</p></div></div><div className="settings-user-row"><div className="profile-avatar profile-avatar-large">{snapshot.user.name.split(" ").map((part) => part[0]).join("")}</div><div><strong>{snapshot.user.name}</strong><span>{snapshot.user.role === "owner" ? "Owner · full studio access" : "Staff · assigned production"}</span></div><span className="session-local-pill"><i />LOCAL SESSION</span></div><button className="settings-signout" onClick={() => { signOut(); window.location.reload(); }}><LogOut size={15} /> Sign out of this device</button></section>
      <section className="panel settings-offline"><div className="settings-section-heading"><span className="settings-icon settings-icon-blue"><Activity size={18} /></span><div><h3>Made to travel with you</h3><p>Install this workspace for a quieter, app-like feel.</p></div></div><div className="offline-status-row"><span className="offline-illustration"><Factory size={22} /></span><span><strong>Works offline</strong><small>Your factory data stays in your browser, ready on this device.</small></span><span className="status-badge status-completed">Ready</span></div>{installPrompt && <Button className="button-primary" onClick={showInstall}><Download size={16} /> Install StitchTrack</Button>}</section>
      <section className="panel settings-reset"><div className="settings-section-heading"><span className="settings-icon settings-icon-rose"><RefreshCcw size={18} /></span><div><h3>Reset demo data</h3><p>Replace your local changes with the original sample workshop.</p></div></div><div className="reset-row"><div><strong>Start fresh with the sample records</strong><span>Resets rolls, work orders, team entries and dispatch to the seeded demo. This cannot be undone.</span></div><Button variant="outline" className="reset-button" onClick={onReset}><RefreshCcw size={15} /> Reset demo data</Button></div></section></div>
      <aside className="settings-side"><div className="settings-about-card"><div className="about-logo"><div className="brand-mark"><Factory size={19} /></div><span>StitchTrack <small>DEMO</small></span></div><p>A little more flow on the factory floor.</p><div className="about-divider" /><div><span>VERSION</span><strong>Local demo · 1.0</strong></div><div><span>STORAGE</span><strong>Only this browser</strong></div><div><span>STATUS</span><strong className="about-status"><i />Ready for a long shift</strong></div></div><div className="settings-tip"><Sparkles size={17} /><strong>Your data, your device.</strong><span>This is a self-contained client demo. The two demo accounts are a convenient preview, not production security.</span></div></aside></div>
  </div>;
}

function DemoModal({ modal, snapshot, onClose, onSubmit, error }: { modal: Exclude<ModalName, null>; snapshot: DemoSnapshot; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; error: string }) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const modalContent: Record<Exclude<ModalName, null>, { title: string; eyebrow: string; description: string; submit: string }> = {
    purchase: { title: "Record a fabric purchase", eyebrow: "INVENTORY · RECEIVING", description: "One invoice, as many rolls as you received.", submit: "Add rolls to stock" },
    opening: { title: "Count your opening stock", eyebrow: "INVENTORY · FIRST COUNT", description: "Add a physical count in meters for a fresh start.", submit: "Save opening count" },
    lot: { title: "Create a work order", eyebrow: "COLLECTION · NEW RUN", description: "Allocate fabric and make room for a considered run.", submit: "Create work order" },
    assignment: { title: "Share the work", eyebrow: "PRODUCTION · ASSIGNMENT", description: "Give a worker their part of an open order.", submit: "Assign the work" },
    production: { title: "Record a shift", eyebrow: "PRODUCTION · DAILY ENTRY", description: "Pieces, wastage and what came back to the rack.", submit: "Save production" },
    issue: { title: "Issue fabric", eyebrow: "INVENTORY · FLOOR ISSUE", description: "Meters are taken from the oldest available rolls first.", submit: "Issue from stock" },
    dispatch: { title: "Start a dispatch", eyebrow: "FULFILMENT · NEW CHALLAN", description: "Scan serials or enter them one per line to build a packing list.", submit: "Create dispatch" },
    reconcile: { title: "Reconcile a receipt", eyebrow: "FULFILMENT · RECEIPT", description: "Paste or scan only the serials that arrived at the store.", submit: "Save received pieces" },
  };
  const content = modalContent[modal];
  useEffect(() => { if (modal === "dispatch" || modal === "reconcile") inputRef.current?.focus(); }, [modal]);
  const dialogFields: Record<Exclude<ModalName, null>, ReactNode> = {
    purchase: <><FormSelect name="fabricId" label="Fabric" options={snapshot.fabrics.map((fabric) => ({ value: fabric.id, label: `${fabric.name} · ${fabric.color}` }))} /><FormSelect name="supplierId" label="Supplier" options={snapshot.suppliers.map((supplier) => ({ value: supplier.id, label: `${supplier.name} · ${supplier.city}` }))} /><FormInput name="invoiceNo" label="Invoice number" placeholder="e.g. INV-26-224" required /><FormInput name="date" label="Received on" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /><FormInput name="rolls" label="Roll lengths · meters" placeholder="e.g. 120, 85, 140" hint="Enter one or more roll lengths, separated by commas." required /></>,
    opening: <><FormSelect name="fabricId" label="Fabric" options={snapshot.fabrics.map((fabric) => ({ value: fabric.id, label: fabric.name }))} /><FormInput name="date" label="Counted on" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /><FormInput name="meters" label="Counted meters" type="number" placeholder="e.g. 260" min="1" required /></>,
    lot: <><FormSelect name="designId" label="Design / style" options={snapshot.designs.map((design) => ({ value: design.id, label: `${design.name} · ${design.code}` }))} /><FormInput name="target" label="Target quantity · pieces" type="number" min="1" placeholder="120" required /><FormSelect name="fabricId" label="Fabric" options={snapshot.fabrics.map((fabric) => ({ value: fabric.id, label: `${fabric.name} · ${Math.round(fabric.stockMeters)} m available` }))} /><FormInput name="meters" label="Meters to issue" type="number" min="1" placeholder="180" required /><FormInput name="dueDate" label="Due date" type="date" defaultValue={new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)} required /></>,
    assignment: <><FormSelect name="lotId" label="Open work order" options={snapshot.lots.filter((lot) => lot.status !== "Closed").map((lot) => ({ value: lot.id, label: `${lot.id} · ${snapshot.designs.find((design) => design.id === lot.designId)?.name ?? "Design"}` }))} /><FormSelect name="workerId" label="Assign to" options={snapshot.workers.map((worker) => ({ value: worker.id, label: `${worker.name} · ${worker.skill}` }))} /><FormInput name="metersGiven" label="Meters allocated" type="number" min="1" placeholder="24" required /><FormInput name="quantityAssigned" label="Quantity assigned · pieces" type="number" min="1" placeholder="18" required /><FormInput name="dueDate" label="Due date" type="date" defaultValue={new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)} required /></>,
    production: <><FormSelect name="assignmentId" label="Your work assignment" options={snapshot.assignments.map((assignment) => ({ value: assignment.id, label: `${snapshot.workers.find((worker) => worker.id === assignment.workerId)?.name ?? "Worker"} · ${assignment.lotId} · ${assignment.quantityAssigned} pcs` }))} /><FormInput name="date" label="Production date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /><div className="form-two-columns"><FormInput name="piecesCompleted" label="Good pieces" type="number" min="0" placeholder="12" required /><FormInput name="defects" label="Defective pieces" type="number" min="0" placeholder="0" required /></div><div className="form-two-columns"><FormInput name="wastageMeters" label="Wastage · meters" type="number" min="0" step="0.1" placeholder="0.5" required /><FormSelect name="wastageTag" label="Wastage is" options={[{ value: "Measured", label: "Measured" }, { value: "Estimated", label: "Estimated" }]} /></div><div className="form-two-columns"><FormInput name="returnedMeters" label="Leftover returned · meters" type="number" min="0" step="0.1" placeholder="1.0" required /><FormSelect name="defectReason" label="Defect reason" options={["Stitching error", "Fabric fault", "Size issue", "Cutting error", "Other"].map((reason) => ({ value: reason, label: reason }))} /></div><FormInput name="notes" label="Shift notes" placeholder="Anything useful for the next person?" /></>,
    issue: <><FormSelect name="fabricId" label="Fabric" options={snapshot.fabrics.map((fabric) => ({ value: fabric.id, label: `${fabric.name} · ${Math.round(fabric.stockMeters)} m available` }))} /><FormInput name="meters" label="Meters to issue" type="number" min="1" step="0.1" placeholder="24" required /><FormInput name="note" label="Work order or note" placeholder="e.g. LOT-26042" /></>,
    dispatch: <><FormSelect name="storeId" label="Send to store" options={snapshot.stores.map((store) => ({ value: store.id, label: `${store.name} · ${store.city}` }))} /><FormInput name="date" label="Dispatch date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /><FormTextarea name="serials" label="Piece serials" placeholder="Scan each serial, or paste a list separated by spaces or new lines…" rows={5} inputRef={inputRef} hint="Only in-stock pieces can be dispatched. USB and Bluetooth scanners type straight into this field." /></>,
    reconcile: <><FormSelect name="challanId" label="Dispatch challan" options={snapshot.challans.map((challan) => ({ value: challan.id, label: `${challan.id} · ${snapshot.stores.find((store) => store.id === challan.storeId)?.name ?? "Store"} · ${challan.serials.length} sent` }))} /><FormTextarea name="serials" label="Serials received at the store" placeholder="Scan or paste only the pieces that arrived…" rows={7} inputRef={inputRef} hint="Any serial on the challan that is not listed here will be marked missing." /></>,
  };
  return <div className="modal-backdrop" onClick={(event) => { if (event.currentTarget === event.target) onClose(); }}><section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="dialog-header"><div><span className="eyebrow">{content.eyebrow}</span><h2 id="dialog-title">{content.title}</h2><p>{content.description}</p></div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div><form onSubmit={onSubmit} className="dialog-form"><div className="dialog-fields">{dialogFields[modal]}</div>{error && <p className="form-error" role="alert"><AlertCircle size={15} />{error}</p>}<div className="dialog-footer"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><Button className="button-primary" type="submit">{content.submit}<ArrowRight size={15} /></Button></div></form></section></div>;
}

function FormSelect({ name, label, options }: { name: string; label: string; options: { value: string; label: string }[] }) {
  const initial = options[0]?.value ?? "";
  const [value, setValue] = useState(initial);
  useEffect(() => { setValue(initial); }, [initial]);
  return <label className="form-field"><span>{label}</span><input type="hidden" name={name} value={value} /><Select value={value} onValueChange={setValue}><SelectTrigger><SelectValue placeholder="Choose one" /></SelectTrigger><SelectContent>{options.map((option) => <SelectItem value={option.value} key={option.value}>{option.label}</SelectItem>)}</SelectContent></Select></label>;
}

function FormInput({ name, label, placeholder, type = "text", defaultValue, required, min, step, hint }: { name: string; label: string; placeholder?: string; type?: string; defaultValue?: string; required?: boolean; min?: string; step?: string; hint?: string }) {
  return <label className="form-field"><span>{label}</span><input name={name} type={type} placeholder={placeholder} defaultValue={defaultValue} required={required} min={min} step={step} />{hint && <small className="form-hint">{hint}</small>}</label>;
}

function FormTextarea({ name, label, placeholder, rows, inputRef, hint }: { name: string; label: string; placeholder?: string; rows: number; inputRef?: React.RefObject<HTMLTextAreaElement | null>; hint?: string }) {
  return <label className="form-field"><span>{label}</span><textarea ref={inputRef} name={name} placeholder={placeholder} rows={rows} />{hint && <small className="form-hint">{hint}</small>}</label>;
}

function EmptyState({ title, detail, icon }: { title: string; detail: string; icon: ReactNode }) {
  return <div className="empty-state"><span>{icon}</span><strong>{title}</strong><p>{detail}</p></div>;
}

function swatchColor(type: string): string {
  const colors: Record<string, string> = { Cotton: "var(--swatch-cream)", Linen: "var(--swatch-oat)", Denim: "var(--swatch-denim)", Knit: "var(--swatch-sage)", Twill: "var(--swatch-khaki)", Satin: "var(--swatch-charcoal)" };
  return colors[type] ?? "var(--primary)";
}

function formValues(event: FormEvent<HTMLFormElement>): Record<string, string> {
  return Object.fromEntries(Array.from(new FormData(event.currentTarget).entries(), ([key, value]) => [key, String(value)]));
}