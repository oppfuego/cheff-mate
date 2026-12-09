/**
 * Non-httpOnly marker cookie set next to the auth cookies. It carries no secret:
 * it only tells the browser "there may be a session", so anonymous visitors
 * don't have to call /api/auth/me to find out they are logged out.
 */
export const AUTH_HINT_COOKIE = "auth_hint";

/** Fired on window after login, registration or logout. */
export const AUTH_CHANGED_EVENT = "auth:changed";

export function hasAuthHint(): boolean {
    if (typeof document === "undefined") return false;
    return document.cookie.split("; ").includes(`${AUTH_HINT_COOKIE}=1`);
}

/**
 * The hint was there but the session turned out to be dead. Mark it as "0"
 * instead of deleting it, so middleware doesn't re-add it from stale cookies
 * and the browser stops re-checking on every page load.
 */
export function markAuthHintStale(): void {
    if (typeof document === "undefined") return;
    document.cookie = `${AUTH_HINT_COOKIE}=0; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
}

export function notifyAuthChanged(): void {
    if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}
