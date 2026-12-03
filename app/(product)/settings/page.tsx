import type { Metadata } from "next";
import SettingsView from "@/features/settings/components/SettingsView";

export const metadata: Metadata = {
  title: "Settings | Spendwise",
  description: "Manage your Spendwise profile and preferences.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
