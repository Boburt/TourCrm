export function setAuthCookie(token: string) {
  if (typeof window !== "undefined") {
    document.cookie = `tour-crm-auth-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  }
}

export function removeAuthCookie() {
  if (typeof window !== "undefined") {
    document.cookie = "tour-crm-auth-token=; path=/; max-age=0";
  }
}

export function getAuthCookie(): string | null {
  if (typeof window !== "undefined") {
    const matches = document.cookie.match(/tour-crm-auth-token=([^;]+)/);
    return matches ? matches[1] : null;
  }
  return null;
}
