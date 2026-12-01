// Tiny API client. Cookies carry the JWT; we also keep a CSRF token for the fixed path.
let csrfToken: string | null = null;

async function req(method: string, path: string, body?: any, isForm = false) {
  const headers: Record<string, string> = {};
  if (!isForm) headers['Content-Type'] = 'application/json';
  if (csrfToken && method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
  const res = await fetch(path, {
    method,
    headers,
    credentials: 'include',
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const text = await res.text();
  let data: any = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) throw Object.assign(new Error(data.error || res.statusText), { status: res.status, data });
  return data;
}

export const api = {
  get: (p: string) => req('GET', p),
  post: (p: string, b?: any) => req('POST', p, b),
  patch: (p: string, b?: any) => req('PATCH', p, b),
  postForm: (p: string, form: FormData) => req('POST', p, form, true),
  async refreshCsrf() {
    try { const r = await req('GET', '/api/csrf'); csrfToken = r.csrfToken; } catch { csrfToken = null; }
    return csrfToken;
  },
};

export const money = (n: number | string, cur = 'EUR') =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency: cur }).format(Number(n));
