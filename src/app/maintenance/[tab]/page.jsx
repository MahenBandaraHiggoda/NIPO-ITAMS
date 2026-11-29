import { notFound } from "next/navigation";
import MaintenanceModule from "@/components/maintenance/maintenance-module";

const tabs = { upgrades: "upgrades", warranty: "warranty", "static-ip": "ip" };

export function generateStaticParams() {
  return Object.keys(tabs).map((tab) => ({ tab }));
}

export default async function MaintenanceTabPage({ params }) {
  const { tab } = await params;
  if (!tabs[tab]) notFound();
  return <MaintenanceModule initialTab={tabs[tab]} />;
}
