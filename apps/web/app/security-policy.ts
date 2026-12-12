/**
 * What a page may load. An injected script has no nonce, so it cannot run.
 * Styles stay open, because components set positions and colors on elements.
 */
export function contentSecurityPolicy(nonce: string) {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline'",
    // The import page in admin shows posters before we store them.
    "img-src 'self' data: blob: https://upload.wikimedia.org",
    "font-src 'self'",
    "connect-src 'self'",
    'frame-src https://www.youtube-nocookie.com',
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
}
