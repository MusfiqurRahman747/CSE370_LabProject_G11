import { randomBytes } from "node:crypto";
console.log("ADMIN_CODE=" + randomBytes(18).toString("base64url"));