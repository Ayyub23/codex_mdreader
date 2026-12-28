export type Position = { mode: number; last: number; top: number; ratio: number };
export type Doc = Position & {
  id: string;
  path: string;
  text: string;
  title: string;
  dirty: boolean;
  baseline: string | null;
  revision: number;
};
export type Session = {
  docs: Doc[];
  active: string;
  recent: string[];
  theme: string;
  transfer?: unknown;
  message?: string;
};
export type Action =
  "open" | "recent" | "drop" | "new" | "save" | "as" | "close" | "move" | "window" | "quit" | "select";
export type Bridge = {
  init(): Promise<Session>;
  file(action: Action, id: string, arg?: unknown): Promise<void>;
  edit(id: string, text: string, revision: number): void;
  position(id: string, value: Position, flush: boolean): void;
  session(fn: (s: Session) => void): void;
  ready(id: string): void;
  theme(value: string): void;
  fullscreen(): void;
  export(id: string, kind: "pdf" | "html", html: string): Promise<boolean>;
  link(url: string): void;
};
declare global {
  interface Window {
    reader: Bridge;
  }
}
