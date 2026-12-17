import { Audit } from "./components/Audit";
import { Decisions } from "./components/Decisions";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Market } from "./components/Market";
import { Method } from "./components/Method";
import { Nav } from "./components/Nav";
import { Opinion } from "./components/Opinion";
import { Plan30 } from "./components/Plan30";
import { Workbench } from "./components/Workbench";
import { AuditProvider, useAudit } from "./lib/store";

function Shell() {
  const { toast } = useAudit();

  return (
    <>
      <div className="grain" aria-hidden />
      <div
        className="glow"
        aria-hidden
        style={{ width: 520, height: 520, top: -180, left: -120, background: "rgba(232,255,89,.16)" }}
      />
      <div
        className="glow"
        aria-hidden
        style={{ width: 600, height: 600, top: "38%", right: -260, background: "rgba(255,92,53,.10)" }}
      />

      <Nav />

      <main>
        <Hero />
        <Method />
        <Audit />
        <Market />
        <Opinion />
        <Workbench />
        <Plan30 />
        <Decisions />
      </main>

      <Footer />

      <div className={`toast ${toast ? "is-on" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuditProvider>
      <Shell />
    </AuditProvider>
  );
}
