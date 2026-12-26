const url = process.env.NEXT_PUBLIC_API_URL || "https://api.aixx.com.sg";

export const API_BASE_URL = `${url.replace(/\/+$/, "")}/api`;
export const SIGNIN_PATH = "/login";