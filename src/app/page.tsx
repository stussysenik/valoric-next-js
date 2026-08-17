"use client";

import { Sidebar } from "@/components/notion/Sidebar";
import { TopBar } from "@/components/notion/TopBar";
import { PageView } from "@/components/notion/PageView";
import { SlashMenu } from "@/components/notion/SlashMenu";
import { SearchModal } from "@/components/notion/SearchModal";
import { ShortcutsHelp } from "@/components/notion/ShortcutsHelp";
import { useWorkspace } from "@/lib/notion/store";

export default function NotionApp() {
  const ws = useWorkspace();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        <TopBar />
        <PageView />
      </div>

      {/* Overlays */}
      <SlashMenu />
      <SearchModal />
      <ShortcutsHelp />
    </div>
  );
}
