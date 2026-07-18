import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopNav } from "@/components/layout/top-nav";
import { DecisionCanvas } from "@/components/canvas/decision-canvas";
import { DetailsPanel } from "@/components/canvas/details-panel";

export default function CanvasPage() {
  return <div className="flex h-screen overflow-hidden"><AppSidebar /><main className="flex min-w-0 flex-1 flex-col"><TopNav title="Choose a new HQ location" /><section className="flex min-h-0 flex-1"><div className="min-w-0 flex-1"><DecisionCanvas /></div><DetailsPanel /></section></main></div>;
}
