// ─── Notion Clone Types ───────────────────────────────────────────────────────

export type BlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bullet_list"
  | "numbered_list"
  | "todo"
  | "toggle"
  | "code"
  | "quote"
  | "callout"
  | "divider"
  | "image";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  children?: Block[];
  open?: boolean;
  language?: string;
  url?: string;
}

export interface Page {
  id: string;
  title: string;
  icon: string;
  coverImage?: string;
  blocks: Block[];
  parentId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Workspace {
  pages: Record<string, Page>;
  rootPageIds: string[];
  activePageId: string | null;
  sidebarOpen: boolean;
}

// Slash command metadata
export interface SlashCommand {
  type: BlockType;
  label: string;
  description: string;
  icon: string;
  shortcut?: string;
}
