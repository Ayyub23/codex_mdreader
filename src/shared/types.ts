export type Doc = { path: string; text: string; dirty?: boolean };
export type Session = { doc: Doc; recent: string[]; theme: string };
export type Bridge = {
  init(): Promise<Session>;
  file(
    action: "open" | "new" | "save" | "as" | "recent" | "drop",
    doc: Doc,
    arg?: number | File,
  ): Promise<Session | null>;
  draft(doc: Doc): void;
  theme(value: string): void;
  fullscreen(): void;
  export(kind: "html" | "pdf", html: string): Promise<boolean>;
  link(url: string): void;
  closing(fn: () => void): void;
  close(doc: Doc): void;
};
declare global {
  interface Window {
    reader: Bridge;
  }
}
