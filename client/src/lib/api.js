const ADMIN_STORAGE_KEY = "fixbee_admin_code";

export const adminSession = {
  get: () => sessionStorage.getItem(ADMIN_STORAGE_KEY) ?? "",
  set: (code) => sessionStorage.setItem(ADMIN_STORAGE_KEY, code),
  clear: () => sessionStorage.removeItem(ADMIN_STORAGE_KEY),
};

const PROVIDER_STORAGE_KEY = "fixbee_shop_login";

export const providerSession = {
  get: () => JSON.parse(sessionStorage.getItem(PROVIDER_STORAGE_KEY) ?? "null"),
  set: (login) => sessionStorage.setItem(PROVIDER_STORAGE_KEY, JSON.stringify(login)),
  clear: () => sessionStorage.removeItem(PROVIDER_STORAGE_KEY),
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

export function providerApi(path, options = {}) {
  const { name = "", phone = "" } = providerSession.get() ?? {};
  return api(path, {
    ...options,
    // Encoded because headers only allow Latin characters and shop names can be in Bangla.
    headers: { "x-shop-name": encodeURIComponent(name), "x-shop-phone": encodeURIComponent(phone), ...options.headers },
  });
}
