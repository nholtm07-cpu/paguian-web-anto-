// Internal SHA-256 digests used only when local .env variables are not defined.
// Never exposed in the user interface.
const FALLBACK_EMAIL_DIGEST =
  'e24f321abf655c976480e73542b7b18511979bbb3f76e81e818a05c05f489e56';
const FALLBACK_PASSWORD_DIGEST =
  '9ef36375e1e35c33b7468e2330449868b5cd248af04c253534ea4933a492c42d';

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Verifies admin login credentials against VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD
 * when defined in .env, falling back to internal SHA-256 digests only when unset.
 */
export async function verifyAdminCredentials(
  email: string,
  password: string,
  envEmail?: string,
  envPassword?: string
): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  if (!normalizedEmail || !normalizedPassword) {
    return false;
  }

  const configuredEmail = (envEmail ?? '').trim().toLowerCase();
  const configuredPassword = (envPassword ?? '').trim();

  if (configuredEmail && configuredPassword) {
    return (
      normalizedEmail === configuredEmail &&
      normalizedPassword === configuredPassword
    );
  }

  const [emailDigest, passwordDigest] = await Promise.all([
    sha256Hex(normalizedEmail),
    sha256Hex(normalizedPassword),
  ]);

  return (
    emailDigest === FALLBACK_EMAIL_DIGEST &&
    passwordDigest === FALLBACK_PASSWORD_DIGEST
  );
}

/**
 * Sanitizes optional user-entered meeting URLs to allow only safe https:// links.
 */
export function sanitizeHttpsUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}
