/** Public adapter contract. Foundry applications and Documents are live objects. */
export type PasteMediaKind = "image" | "video" | "pdf" | "audio" | "uvtt" | "json" | "html" | "text";
export interface PasteScope {
  readonly target: "canvas" | "sheet" | "chat" | "playlist" | "directory" | "row";
  readonly kind: PasteMediaKind;
}
export interface CreatedDocument {
  readonly id: string;
  readonly uuid: string;
  readonly documentName: string;
}
export interface PasteInspection extends PasteScope {
  readonly activeElement: HTMLElement;
  readonly activeWindow: object | null;
  readonly activeDocument: object | null;
  readonly scene: object | null;
  readonly level: object | null;
  readonly canvasCoords: Readonly<{x: number; y: number}> | null;
  readonly controlledTokens: readonly object[];
  readonly controlledTiles: readonly object[];
  readonly modifiers: Readonly<{shift: boolean; alt: boolean; ctrlOrMeta: boolean}>;
  readonly files: readonly Readonly<{type: string; size: number; extension?: string}>[];
}
export interface PasteContext extends Omit<PasteInspection, "files"> {
  readonly files: readonly File[];
  readonly text: string | null;
  readonly html: string | null;
  ensureUploaded(file?: File, subfolder?: string): Promise<string>;
  isCurrent(): boolean;
}
export interface PasteAction {
  id: string;
  label: string;
  icon: string;
  priority: number;
  exclusive?: boolean;
  execute(ctx: PasteContext): Promise<CreatedDocument[] | void>;
}
export interface PasteIntegration {
  moduleId: string;
  label: string;
  targets: PasteScope["target"][];
  kinds: PasteMediaKind[];
  application?: object;
  subfolders?: string[];
  isAvailable?(): boolean;
  onInit?(): void;
  onReady?(): void;
  shouldYield?(ctx: PasteInspection): boolean;
  resolveActions?(ctx: PasteInspection): PasteAction[];
  onDocumentsCreated?(docs: CreatedDocument[], ctx: PasteScope | PasteContext): Promise<void>;
}
export function registerIntegration(adapter: PasteIntegration): () => void;
export function uploadFile(file: File, subfolder?: string): Promise<string>;
