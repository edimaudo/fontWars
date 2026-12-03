/**
 * Runtime detection for the standalone web preview versus Reddit's Devvit
 * webview. Keep this module free of Devvit imports so it can be used by both
 * the splash screen and browser-preview telemetry code.
 */
export function isWebPreview(): boolean {
  if (typeof window === 'undefined') return false;

  const { hostname, search } = window.location;
  const host = hostname.toLowerCase();

  // Explicit override is useful for preview deployments and local QA.
  const params = new URLSearchParams(search);
  if (params.get('webPreview') === '1' || params.get('platform') === 'web') {
    return true;
  }

  // Local/Vercel hosts are the supported standalone preview environments.
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.vercel.app')
  ) {
    return true;
  }

  // Reddit and Devvit hosts are not standalone web previews.
  if (
    host === 'reddit.com' ||
    host.endsWith('.reddit.com') ||
    host === 'redd.it' ||
    host.endsWith('.redd.it') ||
    host === 'devvit.com' ||
    host.endsWith('.devvit.com')
  ) {
    return false;
  }

  // Unknown hosts default to the Devvit/platform path. Standalone previews
  // should use localhost, Vercel, or the explicit webPreview override above.
  return false;
}
