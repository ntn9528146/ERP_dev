export const AUTH_COOKIE_NAME = "devgyan_erp_session";

export function isValidSessionToken(token?: string | null): boolean {
  if (!token) return false;
  return token.trim().length >= 24;
}
