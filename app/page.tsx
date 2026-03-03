"use client";

import { FormEvent, useMemo, useState } from "react";
import Google from "@/public/google.png";
import Image from "next/image";
import Apple from "@/public/apple.png";
import Meta from "@/public/meta.png";
import EyeOff from "@/public/eye-off.svg";
import Eye from "@/public/eye.svg";

type Theme = "dark" | "light";
type Screen = "login" | "dashboard" | "scanDetail";
type Status = "Completed" | "Scheduled" | "Failed" | "Running";
type Severity = "critical" | "high" | "medium" | "low";

type ScanRow = {
  id: string;
  name: string;
  type: string;
  status: Status;
  progress: number;
  vulnerabilities: Record<Severity, number>;
  lastScan: string;
  target: string;
};

type Finding = {
  id: string;
  severity: Severity;
  timestamp: string;
  title: string;
  endpoint: string;
  description: string;
};

const navItems = [
  "Dashboard",
  "Projects",
  "Scans",
  "Schedule",
  "Notifications",
  "Settings",
  "Support",
] as const;

const navIcons: Record<(typeof navItems)[number], string> = {
  Dashboard: "\u25A6",
  Projects: "\u25A1",
  Scans: "\u25D4",
  Schedule: "\u25F7",
  Notifications: "\u25D4",
  Settings: "\u2699",
  Support: "i",
};

const scanRows: ScanRow[] = [
  {
    id: "scan-001",
    name: "Helpdesk External Attack Surface",
    type: "Grey Box",
    status: "Running",
    progress: 56,
    vulnerabilities: { critical: 3, high: 6, medium: 8, low: 2 },
    lastScan: "Started 14 min ago",
    target: "helpdesk.democorp.com",
  },
  {
    id: "scan-002",
    name: "E-Commerce API Security",
    type: "Black Box",
    status: "Completed",
    progress: 100,
    vulnerabilities: { critical: 1, high: 4, medium: 5, low: 3 },
    lastScan: "4 days ago",
    target: "api.storefront.io",
  },
  {
    id: "scan-003",
    name: "Employee Portal Regression",
    type: "White Box",
    status: "Scheduled",
    progress: 0,
    vulnerabilities: { critical: 0, high: 0, medium: 0, low: 0 },
    lastScan: "In 2 hours",
    target: "portal.internal",
  },
  {
    id: "scan-004",
    name: "IoT Edge Controller Audit",
    type: "Black Box",
    status: "Failed",
    progress: 12,
    vulnerabilities: { critical: 0, high: 2, medium: 1, low: 0 },
    lastScan: "3 days ago",
    target: "iot.gateway.lab",
  },
  {
    id: "scan-005",
    name: "SSO Identity Layer Validation",
    type: "Grey Box",
    status: "Completed",
    progress: 100,
    vulnerabilities: { critical: 2, high: 5, medium: 3, low: 1 },
    lastScan: "Yesterday",
    target: "sso.democorp.com",
  },
];

const activityLogs = [
  "[09:00:00] Starting reconnaissance on helpdesk.democorp.com",
  "[09:01:10] Target is online. Enumerating open services and routes",
  "[09:02:45] Apache httpd 2.4.65 detected on port 80, probing app endpoints",
  "[09:03:52] Login page located. Found dev comment with test credential reference",
  "[09:04:31] POST denied on /password/test. Inspecting client-side request flow",
  "[09:05:46] Testing alternate endpoint paths and auth vectors",
  "[09:06:27] Header injection using X-UserId exposed cross-account dashboard data",
];

const verificationLogs = [
  "Loop 1: Reproduced response tampering with X-UserId:10032 -> 200 OK",
  "Loop 2: Switching X-UserId:10033 returns different profile payload",
  "Loop 3: Session remains valid across unauthorized user contexts",
  "Loop 4: Added replay guard checks and confirmed bypass persists",
  "Loop 5: Captured packet trace for final report evidence",
];

const findings: Finding[] = [
  {
    id: "f-1",
    severity: "critical",
    timestamp: "10:45:21",
    title: "SQL Injection in Authentication Endpoint",
    endpoint: "/api/users/profile",
    description:
      "Time-based blind SQL injection confirmed in authentication flow. Exploitation enables database-level access.",
  },
  {
    id: "f-2",
    severity: "high",
    timestamp: "10:46:19",
    title: "Unauthorized Access to User Metadata",
    endpoint: "/api/auth/login",
    description:
      "Low-privileged account can enumerate metadata for unrelated users due to missing authorization checks.",
  },
  {
    id: "f-3",
    severity: "medium",
    timestamp: "10:48:02",
    title: "Broken Authentication Rate Limiting",
    endpoint: "/api/search",
    description:
      "No effective throttling was detected for login attempts, enabling automated brute-force abuse.",
  },
];

export default function Home() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [screen, setScreen] = useState<Screen>("login");
  const [selectedScan, setSelectedScan] = useState<ScanRow>(scanRows[0]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const isLogin = screen === "login";

  return (
    <div className={`app-shell theme-${theme} ${isLogin ? "login-mode" : ""}`}>
      {isLogin ? (
        <LoginScreen onLogin={() => { setTheme("dark"); setScreen("dashboard"); }} />
      ) : (
        <div className="layout-wrap">
          <Sidebar
            mobileMenu={mobileMenu}
            onClose={() => setMobileMenu(false)}
            active={screen === "dashboard" ? "Dashboard" : "Scans"}
            onNavigate={(item) => {
              if (item === "Dashboard") {
                setScreen("dashboard");
                setMobileMenu(false);
                return;
              }
              if (item === "Scans") {
                setScreen("scanDetail");
                setMobileMenu(false);
                return;
              }
              showToast(`${item} section coming soon`);
            }}
          />
          <main className="main-content">
            <TopBar
              onMenu={() => setMobileMenu((v) => !v)}
              onAction={(text) => showToast(text)}
              isDetail={screen === "scanDetail"}
              theme={theme}
              onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
            />
            {screen === "dashboard" ? (
              <DashboardScreen
                onOpenDetail={(scan) => {
                  setSelectedScan(scan);
                  setScreen("scanDetail");
                }}
                onAction={(text) => showToast(text)}
              />
            ) : (
              <ScanDetailScreen
                scan={selectedScan}
              />
            )}
          </main>
        </div>
      )}
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onLogin();
  };

  return (
    <section className="login-root">
      <div className="login-left">
        <p className="brand">
          <span className="brand-dot" />
          aps
        </p>
        <h1>
          Expert level Cybersecurity
          <br />
          in <span className="teal-text">hours</span> not weeks.
        </h1>
        <p className="sub">What&apos;s included</p>
        <ul className="feature-list">
          <li>
            <span className="check-mark">&#10003;</span>
            Effortlessly spider and map targets to uncover hidden security flaws
          </li>
          <li>
            <span className="check-mark">&#10003;</span>
            Deliver high-quality, validated findings in hours, not weeks.
          </li>
          <li>
            <span className="check-mark">&#10003;</span>
            Generate professional, enterprise-grade security reports
            automatically.
          </li>
        </ul>
        <div className="trust-box">
          <p className="trustpilot">&#9733; Trustpilot</p>
          <p>
            Rated 4.5/5.0 <small>(100k+ reviews)</small>
          </p>
        </div>
      </div>
      <form className="login-card" onSubmit={onSubmit}>
        <h2>Sign up</h2>
        <p className="muted">
          Already have an account? <a href="#">Log in</a>
        </p>
        <div className="form-stack">
          <input required placeholder="First name*" />
          <input required placeholder="Last name*" />
          <input type="email" required placeholder="Email address*" />
          <div className="password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              placeholder="Password (8+ characters)*"
            />
            <button
              className="password-icon"
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <Image
                src={showPassword ? Eye : EyeOff}
                alt={showPassword ? "Hide password" : "Show password"}
                width={16}
                height={16}
              />
            </button>
          </div>
        </div>
        <label className="check-row">
          <input
            type="checkbox"
            required
            onInvalid={(event) =>
              event.currentTarget.setCustomValidity("Please accept Terms & Privacy Policy to continue.")
            }
            onChange={(event) => event.currentTarget.setCustomValidity("")}
          />
          <span>
            I agree to Aps&apos;s <a href="#">Terms &amp; Conditions</a> and
            acknowledge the <a href="#">Privacy Policy</a>
          </span>
        </label>

        <button className="btn btn-primary signup-btn" type="submit">
          Create account
        </button>

        <div className="social-row">
          <button
            className="btn social-btn apple"
            type="button"
            aria-label="Continue with Apple"
          >
            <Image className="social-icon" src={Apple} alt="Apple" width={18} height={18} />
          </button>
          <button
            className="btn social-btn google"
            type="button"
            aria-label="Continue with Google"
          >
            <Image className="social-icon" src={Google} alt="Google" width={18} height={18} />
          </button>
          <button
            className="btn social-btn meta"
            type="button"
            aria-label="Continue with Meta"
          >
            <Image className="social-icon" src={Meta} alt="Meta" width={18} height={18} />
          </button>
        </div>
      </form>
    </section>
  );
}

function Sidebar({
  mobileMenu,
  onClose,
  active,
  onNavigate,
}: {
  mobileMenu: boolean;
  onClose: () => void;
  active: string;
  onNavigate: (item: (typeof navItems)[number]) => void;
}) {
  return (
    <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
      <div className="sidebar-brand">
        <span className="sidebar-logo-dot" />
        aps
      </div>
      <nav>
        {navItems.map((item) => (
          <button
            key={item}
            className={`side-link ${item === active ? "active" : ""}`}
            type="button"
            onClick={() => onNavigate(item)}
          >
            <span className="side-icon">{navIcons[item]}</span>
            {item}
          </button>
        ))}
      </nav>
      <div className="profile-card">
        <div className="profile-row">
          <div className="avatar">{"\uD83D\uDC68"}</div>
          <div>
            <p>admin@edu.com</p>
            <small>Security Lead</small>
          </div>
          <span className="profile-arrow">{"\u203A"}</span>
        </div>
      </div>
      <button className="sidebar-close" onClick={onClose} type="button">
        Close
      </button>
    </aside>
  );
}

function TopBar({
  onMenu,
  onAction,
  isDetail,
  theme,
  onToggleTheme,
}: {
  onMenu: () => void;
  onAction: (message: string) => void;
  isDetail: boolean;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  return (
    <header className="top-bar">
      <button className="btn menu-btn" type="button" onClick={onMenu}>
        Menu
      </button>
      <div className="crumbs">
        <strong>Scan</strong>
        <span>/</span>
        <span>Private Assets</span>
        <span>/</span>
        <a href="#">New Scan</a>
      </div>
      <div className="top-actions">
        <button className="btn mode-btn" type="button" onClick={onToggleTheme}>
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
        <button className="btn" type="button" onClick={() => onAction("Report export started")}>Export Report</button>
        <button className="btn danger" type="button" onClick={() => onAction("Scan stop requested")}>Stop Scan</button>
        {isDetail ? null : (
          <button className="btn btn-primary" type="button" onClick={() => onAction("New scan dialog opened")}>New Scan</button>
        )}
      </div>
    </header>
  );
}

function DashboardScreen({
  onOpenDetail,
  onAction,
}: {
  onOpenDetail: (scan: ScanRow) => void;
  onAction: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const dashboardRows = useMemo<ScanRow[]>(() => [
    ...Array.from({ length: 7 }).map((_, idx) => ({
      id: `web-${idx}`,
      name: "Web App Servers",
      type: "Greybox",
      status: "Completed" as Status,
      progress: 100,
      vulnerabilities: { critical: 5, high: 12, medium: 23, low: 18 },
      lastScan: "4d ago",
      target: "web.internal",
    })),
    {
      id: "web-s1",
      name: "Web App Servers",
      type: "Greybox",
      status: "Scheduled",
      progress: 100,
      vulnerabilities: { critical: 5, high: 12, medium: 0, low: 0 },
      lastScan: "4d ago",
      target: "web.internal",
    },
    {
      id: "web-s2",
      name: "Web App Servers",
      type: "Greybox",
      status: "Scheduled",
      progress: 100,
      vulnerabilities: { critical: 5, high: 12, medium: 0, low: 0 },
      lastScan: "4d ago",
      target: "web.internal",
    },
    {
      id: "iot-1",
      name: "IoT Devices",
      type: "Blackbox",
      status: "Failed",
      progress: 10,
      vulnerabilities: { critical: 2, high: 4, medium: 8, low: 1 },
      lastScan: "3d ago",
      target: "iot.lab",
    },
    {
      id: "temp-1",
      name: "Temp Data",
      type: "Blackbox",
      status: "Failed",
      progress: 10,
      vulnerabilities: { critical: 2, high: 4, medium: 8, low: 1 },
      lastScan: "3d ago",
      target: "temp.db",
    },
  ], []);

  const filtered = useMemo(() => {
    return dashboardRows.filter((scan) => {
      const matchQuery = `${scan.name} ${scan.type}`.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === "all" ? true : scan.status === status;
      return matchQuery && matchStatus;
    });
  }, [dashboardRows, query, status]);

  return (
    <section className="screen-section">
      <div className="org-strip">
        <span className="metric"><small>Org:</small> Project X</span>
        <span className="metric"><small>Owner:</small> Nammagiri</span>
        <span className="metric"><small>Total Scans:</small> 100</span>
        <span className="metric"><small>Scheduled:</small> 1000</span>
        <span className="metric"><small>Rescans:</small> 100</span>
        <span className="metric"><small>Failed Scans:</small> 100</span>
        <span className="fresh">10 mins ago</span>
      </div>
      <div className="stats-grid">
        <StatCard label="Critical" value={86} delta="+2% increase than yesterday" tone="critical" />
        <StatCard label="High" value={16} delta="+0.9% increase than yesterday" tone="high" />
        <StatCard label="Medium" value={26} delta="+0.9% decrease than yesterday" tone="medium" />
        <StatCard label="Low" value={16} delta="+0.9% increase than yesterday" tone="low" />
      </div>
      <div className="table-card">
        <div className="table-toolbar">
          <input
            placeholder="Search scans by name or type..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="btn" onClick={() => setStatus(status === "all" ? "Completed" : "all")} type="button">
            Filter
          </button>
          <button className="btn" type="button">
            Columns
          </button>
          <button className="btn btn-primary" onClick={() => onAction("New scan dialog opened")} type="button">
            + New scan
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Scan Name</th>
                <th>Type</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Vulnerability</th>
                <th>Last Scan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((scan) => (
                <tr key={scan.id} onClick={() => onOpenDetail(scan)}>
                  <td>{scan.name}</td>
                  <td>{scan.type}</td>
                  <td>
                    <StatusChip status={scan.status} />
                  </td>
                  <td className="progress-cell">
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${scan.progress}%` }} />
                    </div>
                    <span>{scan.progress}%</span>
                  </td>
                  <td className="badge-row">
                    <SeverityBadge severity="critical" value={scan.vulnerabilities.critical} />
                    <SeverityBadge severity="high" value={scan.vulnerabilities.high} />
                    <SeverityBadge severity="medium" value={scan.vulnerabilities.medium} />
                    <SeverityBadge severity="low" value={scan.vulnerabilities.low} />
                  </td>
                  <td>{scan.lastScan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ScanDetailScreen({ scan }: { scan: ScanRow }) {
  const [tab, setTab] = useState<"activity" | "verification">("activity");
  const logs = tab === "activity" ? activityLogs : verificationLogs;

  return (
    <section className="screen-section scan-detail-page">
      <div className="scan-hero">
        <div className="hero-progress">
          <div className="hero-ring">
            <strong>0%</strong>
            <span>InProgress</span>
          </div>
        </div>
        <div className="hero-main">
          <div className="hero-steps">
            {["Spidering", "Mapping", "Testing", "Validating", "Reporting"].map((step, index) => (
              <div key={step} className={`hero-step ${index === 0 ? "active" : ""}`}>
                <span className="hero-step-icon">{index + 1}</span>
                <small>{step}</small>
              </div>
            ))}
          </div>
          <div className="hero-meta">
            <MetaItem label="Scan Type" value={scan.type} />
            <MetaItem label="Targets" value={scan.target} />
            <MetaItem label="Started At" value="Nov 22, 09:00AM" />
            <MetaItem label="Credentials" value="2 Active" />
            <MetaItem label="Files" value="Control.pdf" />
            <MetaItem label="Checklists" value="40/350" />
          </div>
        </div>
      </div>

      <div className="scan-workbench">
        <div className="scan-workbench-head">
          <div className="scan-console-title">
            <span className="dot" />
            <strong>Live Scan Console</strong>
            <small>Running...</small>
          </div>
        </div>

        <div className="scan-split">
          <div className="scan-console">
            <div className="tabs">
              <button className={tab === "activity" ? "active" : ""} onClick={() => setTab("activity")} type="button">
                Activity Log
              </button>
              <button className={tab === "verification" ? "active" : ""} onClick={() => setTab("verification")} type="button">
                Verification Loops
              </button>
            </div>
            <pre className="log-window">{logs.join("\n")}</pre>
          </div>

          <aside className="scan-findings">
            <div className="findings-head">Finding Log</div>
            <div className="finding-list">
              {findings.map((finding) => (
                <article key={finding.id} className="finding-card">
                  <div className="finding-row">
                    <span className={`find-badge ${finding.severity}`}>{finding.severity === "critical" ? "Critical" : finding.severity === "high" ? "High" : "Medium"}</span>
                    <span>{finding.timestamp}</span>
                  </div>
                  <h4>{finding.title}</h4>
                  <p className="endpoint">{finding.endpoint}</p>
                  <p>{finding.description}</p>
                </article>
              ))}
            </div>
          </aside>
        </div>
      </div>

      <div className="status-strip">
        <div className="status-left">
          <span className="status-item">Sub-Agents: 0</span>
          <span className="status-item">Parallel Executions: 2</span>
          <span className="status-item">Operations: 1</span>
        </div>
        <div className="status-right">
          <span className="status-critical">Critical: 0</span>
          <span className="status-high">High: 0</span>
          <span className="status-medium">Medium: 0</span>
          <span className="status-low">Low: 0</span>
        </div>
      </div>
    </section>
  );
}

function StatCard({ label, value, delta, tone }: { label: string; value: number; delta: string; tone: Severity }) {
  return (
    <article className="stat-card">
      <div className="stat-head">
        <p>{label} Severity</p>
        <span className={`severity-icon ${tone}`}>{"\u25CF"}</span>
      </div>
      <h3>{value}</h3>
      <small className={`delta ${tone}`}>{delta}</small>
    </article>
  );
}

function StatusChip({ status }: { status: Status }) {
  return <span className={`status-chip ${status.toLowerCase()}`}>{status}</span>;
}

function SeverityBadge({ severity, value }: { severity: Severity; value: number }) {
  return <span className={`badge ${severity}`}>{value}</span>;
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="meta-item">
      <small>{label}</small>
      <p>{value}</p>
    </div>
  );
}
