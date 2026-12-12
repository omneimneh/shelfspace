export type Viewer = {
  name: string;
  /** Only decides which links to show. The API checks every permission. */
  canOpenAdmin: boolean;
};
