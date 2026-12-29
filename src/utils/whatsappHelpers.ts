export interface WhatsappUrlValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
  warning?: string;
}

const WHATSAPP_HOSTS = new Set([
  'chat.whatsapp.com',
  'www.chat.whatsapp.com',
  'whatsapp.com',
  'www.whatsapp.com',
  'wa.me',
  'api.whatsapp.com',
]);

/**
 * Returns a strictly validated https:// URL safe for use in <a href>, or null if empty/invalid.
 */
export function getSafeWhatsappInviteUrl(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (!parsed.hostname) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates an admin-entered WhatsApp group invite URL.
 * An empty string is allowed so the admin can clear an expired link.
 */
export function validateWhatsappInviteUrl(rawUrl: string): WhatsappUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {valid: true, normalized: ''};
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid link starting with https://chat.whatsapp.com/...',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalized: '',
      error: 'Invite link must start with https://',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isWhatsappHost =
    WHATSAPP_HOSTS.has(host) || host.endsWith('.whatsapp.com');

  return {
    valid: true,
    normalized: parsed.toString(),
    warning: isWhatsappHost
      ? undefined
      : 'This does not look like a chat.whatsapp.com invite link. Double-check before saving.',
  };
}

export const BUMSA_PLATFORM_SHARE_URL =
  'https://ais-pre-347zrj2aujgj6shogdolel-782885069280.europe-west1.run.app';

export function formatAnnouncementForWhatsapp(input: {
  title: string;
  body: string;
  category: string;
  publishedAt?: string;
}): string {
  const category = input.category.trim() || 'Official';
  const title = input.title.trim();
  const body = input.body.trim();
  const dateLabel =
    input.publishedAt?.trim() ||
    new Date().toLocaleDateString('en-UG', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return [
    '*BUMSA Nagongera Campus*',
    `_${category} Announcement_`,
    '',
    `*${title}*`,
    '',
    body,
    '',
    `Date: ${dateLabel}`,
    `Read on the BUMSA App: ${BUMSA_PLATFORM_SHARE_URL}`,
  ].join('\n');
}

export function buildWhatsappShareHref(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function formatLinkUpdatedDate(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
