const ADMIN_STORAGE_KEY = "fixbee_admin_code";

// The admin code
export const adminSession = {
  get: () => sessionStorage.getItem(ADMIN_STORAGE_KEY) ?? "",
  set: (code) => sessionStorage.setItem(ADMIN_STORAGE_KEY, code),
  clear: () => sessionStorage.removeItem(ADMIN_STORAGE_KEY),
};

export async function api(path, options = {}) {
  const { headers, ...rest } = options;
  const res = await fetch(`/api${path}`, {
    ...rest,
    headers: { "Content-Type": "application/json", ...headers },
  });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = new Error(data?.error || "Request failed");
    err.status = res.status;
    err.details = data?.errors;
    throw err;
  }
  return data;
}

export function adminApi(path, options = {}) {
  return api(path, {
    ...options,
    headers: { "x-admin-code": adminSession.get(), ...options.headers },
  });
}