import { open } from '@tauri-apps/plugin-shell';

const SPONSOR_URL = 'https://univel.uz';

type SponsorPlacement =
  | 'first_ad_gateway'
  | 'android_banner'
  | 'desktop_banner_fallback';

function sponsorUrlFor(placement: SponsorPlacement): string {
  const url = new URL(SPONSOR_URL);
  url.searchParams.set('psid', placement);
  return url.toString();
}

function isSafeSponsorDestination(destination: string): boolean {
  try {
    const url = new URL(destination);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function openSponsorDestination(destination: string): Promise<boolean> {
  if (!isSafeSponsorDestination(destination)) return false;

  try {
    await open(destination);
    return true;
  } catch {
    return window.open(destination, '_blank', 'noopener,noreferrer') !== null;
  }
}

export async function openSponsorLink(placement: SponsorPlacement): Promise<boolean> {
  return openSponsorDestination(sponsorUrlFor(placement));
}
