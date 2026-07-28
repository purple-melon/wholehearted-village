import type { Profile } from "../../types/domain";

type LinkableProfile = Pick<Profile, "website_url" | "instagram_handle" | "youtube_channel" | "whatsapp_phone">;

function hostnameFor(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** wa.me only wants digits — the stored value may include spaces, dashes, parens, a leading "+". */
function whatsappDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

interface LinkSpec {
  key: string;
  href: string;
  label: string;
}

function buildLinks(profile: LinkableProfile): LinkSpec[] {
  const links: LinkSpec[] = [];

  if (profile.website_url) {
    links.push({ key: "website", href: profile.website_url, label: hostnameFor(profile.website_url) });
  }
  if (profile.instagram_handle) {
    links.push({
      key: "instagram",
      href: `https://instagram.com/${profile.instagram_handle}`,
      label: `Instagram @${profile.instagram_handle}`,
    });
  }
  if (profile.youtube_channel) {
    links.push({
      key: "youtube",
      href: `https://youtube.com/@${profile.youtube_channel}`,
      label: `YouTube @${profile.youtube_channel}`,
    });
  }
  if (profile.whatsapp_phone) {
    links.push({
      key: "whatsapp",
      href: `https://wa.me/${whatsappDigits(profile.whatsapp_phone)}`,
      label: "WhatsApp",
    });
  }

  return links;
}

interface SocialLinksProps {
  profile: LinkableProfile;
  /** Extra classes for the wrapper (e.g. spacing to match surrounding layout) — only applied when there's something to show. */
  className?: string;
}

/** PRD 5.3-adjacent: the optional website/social/WhatsApp links a member can add to their profile. */
export function SocialLinks({ profile, className = "" }: SocialLinksProps): JSX.Element | null {
  const links = buildLinks(profile);
  if (links.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((link) => (
        <a
          key={link.key}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-border bg-surface px-3 py-1 text-sm text-ink transition-colors hover:border-hours/50 hover:text-hours"
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}
