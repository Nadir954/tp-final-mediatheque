export function loginPath(redirect: string) {
  return `/login?redirect=${encodeURIComponent(redirect)}`;
}

export function safeRedirect(redirect: string | null) {
  // Reject backslashes, whitespace and control characters in return URLs.
  const hasUnsafeCharacter = redirect && Array.from(redirect).some((char) => char === "\\" || char.charCodeAt(0) <= 32);
  if (!redirect?.startsWith("/") || redirect.startsWith("//") || hasUnsafeCharacter) {
    return "/catalogue";
  }
  return redirect;
}

