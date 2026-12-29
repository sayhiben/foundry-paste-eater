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
interface IntegrationOptions {
  label: string;
  targets: PasteScope["target"][];
  kinds: PasteMediaKind[];
  application?: object;
  subfolders?: string[];
  isAvailable?(): boolean;
  onInit?(): void;
  onReady?(): void;
}
/** A public registration always belongs to its active module. When restricting
 * it to a system, explicitly provide the same module:<moduleId> identity. */
export interface PasteIntegration extends IntegrationOptions {
  moduleId: string;
  readonly id?: `module:${string}`;
  readonly systemId?: string | readonly string[];
  shouldYield?(ctx: PasteInspection): boolean;
  resolveActions?(ctx: PasteInspection): PasteAction[];
  onDocumentsCreated?(docs: CreatedDocument[], ctx: PasteScope | PasteContext): Promise<void>;
}
/** Internal inspection only. Files are metadata until the user selects an action. */
export interface SystemPasteInspection extends PasteInspection {
  readonly surface: "empty" | "actors" | "items" | "journal" | "editor" | "rules" | "pilot" | "card" | "inventory";
  readonly folder: string | null;
  readonly text: string | null;
}
/** Structured imports have no upload capability or alternate HTML representation. */
export type SystemPasteContext =
  | (Omit<PasteContext, "ensureUploaded" | "kind" | "html"> &
     Pick<SystemPasteInspection, "surface" | "folder"> & {readonly kind: "text" | "json"; readonly html: null})
  | (PasteContext & {readonly kind: Exclude<PasteMediaKind, "text" | "json">});
export interface SystemPasteAction extends Omit<PasteAction, "execute"> {
  execute(ctx: SystemPasteContext): Promise<CreatedDocument[] | false | void>;
}
/** Registered by the bundled runtime, optionally requiring an active companion. */
export interface SystemPasteIntegration extends IntegrationOptions {
  readonly id: `system:${string}` | `module:${string}`;
  readonly systemId: string | readonly string[];
  readonly moduleId?: string;
  shouldYield?(ctx: SystemPasteInspection): boolean;
  resolveActions?(ctx: SystemPasteInspection): SystemPasteAction[];
  onDocumentsCreated?(docs: CreatedDocument[], ctx: PasteScope | SystemPasteContext): Promise<void>;
}
export function registerIntegration(adapter: PasteIntegration): () => void;
export function uploadFile(file: File, subfolder?: string): Promise<string>;
