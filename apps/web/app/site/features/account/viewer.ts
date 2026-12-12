export type Viewer = {
  name: string;
  /** Only decides which links to show. The API checks every permission. */
  canOpenAdmin: boolean;
};

/** Nobody can sign in yet, so every visitor is a guest. */
export function getViewer(_request: Request): Viewer | null {
  return null;
}
