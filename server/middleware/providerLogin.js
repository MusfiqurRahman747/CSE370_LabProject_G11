import { findProviderLogin } from "../src/queries/providers.js";

const BLOCKED = {
  pending: "Your application is still being reviewed. The dashboard opens once your shop is approved.",
  rejected: "This shop is not listed on FixBee. Contact support if you think this is a mistake.",
};

const readHeader = (req, name) => {
  try {
    return decodeURIComponent(req.get(name) ?? "").trim();
  } catch {
    return "";
  }
};

export async function requireProvider(req, res, next) {
  const shopName = readHeader(req, "x-shop-name");
  const phone = readHeader(req, "x-shop-phone");
  const provider = shopName && phone ? await findProviderLogin(shopName, phone) : null;

  if (!provider) {
    return res.status(401).json({ error: "No shop matches this name and phone number" });
  }
  if (provider.verification_status !== "approved") {
    return res.status(403).json({ error: BLOCKED[provider.verification_status] });
  }
  req.provider = provider;
  next();
}
