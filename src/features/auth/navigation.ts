export function loginPath(redirect: string) {
  return `/login?redirect=${encodeURIComponent(redirect)}`;
}

export function safeRedirect(redirect: string | null) {
  if (!redirect?.startsWith("/") || redirect.startsWith("//") || /[\\\u0000-\u0020]/.test(redirect)) {
    return "/catalogue";
  }
  return redirect;
}

