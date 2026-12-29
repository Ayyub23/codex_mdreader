import type { Config, MathState, Request, Source } from "./math";
export type Position = { zoom?: number; mode: number; last: number; top: number; ratio: number };
export type Doc = Position & {
  id: string;
  path: string;
  text: string;
  title: string;
  dirty: boolean;
  baseline: string | null;
  revision: number;
  custom?: Config;
};
import type { Library, Task, Scheme } from "./themes";
export type Session = Library & {
  math: MathState;
  docs: Doc[];
  active: string;
  recent: string[];
  nonce?: string;
  transfer?: unknown;
  message?: string;
};
export type TreeRow = { relative: string; folder: boolean; depth: number };
export type TreeResult = { root: string; rows: TreeRow[]; skipped: number };
export type Strip = { top: number; bottom: number; edges: number[][] };
export type Point = { x: number; y: number };
export type Action =
  | "tree"
  | "drag"
  | "open"
  | "recent"
  | "drop"
  | "new"
  | "save"
  | "as"
  | "close"
  | "move"
  | "window"
  | "quit"
  | "select";
export type Bridge = {
  math(id: string, request: Request): Promise<Source[] | undefined>;
  tree(id: string, up: number, expanded: string[], query: string): Promise<TreeResult>;
  strip(value: Strip): void;
  hover(point: Point | null): void;
  marker(fn: (x: number | null) => void): void;
  init(): Promise<Session>;
  file(action: Action, id: string, arg?: unknown): Promise<void>;
  edit(id: string, text: string, revision: number): void;
  position(id: string, value: Position, flush: boolean): void;
  session(fn: (s: Session) => void): void;
  ready(id: string, nonce: string): void;
  theme(value: Task): Promise<Scheme[] | undefined>;
  colors(fn: (lib: Library) => void): void;
  fullscreen(): void;
  export(id: string, kind: "pdf" | "html", html: string): Promise<boolean>;
  link(url: string): void;
};
declare global {
  interface Window {
    reader: Bridge;
  }
}
