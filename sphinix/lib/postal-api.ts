/**
 * Indian Postal PIN Code API – https://www.postalpincode.in/Api-Details
 * GET https://api.postalpincode.in/pincode/{PINCODE}
 * GET https://api.postalpincode.in/postoffice/{POSTOFFICEBRANCHNAME}
 */

const BASE = "https://api.postalpincode.in";

export interface PostOfficeEntry {
  Name: string;
  Description?: string;
  BranchType?: string;
  DeliveryStatus?: string;
  Circle?: string;
  District?: string;
  Division?: string;
  Region?: string;
  State?: string;
  Country?: string;
  PINCode?: string;
}

export interface PostalApiResponse {
  Status: string;
  Message: string;
  PostOffice: PostOfficeEntry[] | null;
}

export async function fetchByPincode(pincode: string): Promise<PostalApiResponse | null> {
  const digits = pincode.replace(/\D/g, "").slice(0, 6);
  if (digits.length !== 6) return null;
  try {
    const res = await fetch(`${BASE}/pincode/${digits}`);
    if (!res.ok) return null;
    const data = (await res.json()) as PostalApiResponse;
    if (data.Status?.toLowerCase() !== "success" || !Array.isArray(data.PostOffice)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function fetchByPostOfficeName(name: string): Promise<PostalApiResponse | null> {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (!trimmed) return null;
  try {
    const res = await fetch(`${BASE}/postoffice/${encodeURIComponent(trimmed)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as PostalApiResponse;
    if (data.Status?.toLowerCase() !== "success" || !Array.isArray(data.PostOffice)) return null;
    return data;
  } catch {
    return null;
  }
}

/** Format first post office as a short address string */
export function formatPostOfficeAddress(po: PostOfficeEntry): string {
  const parts = [po.Name, po.District, po.State].filter(Boolean);
  return parts.join(", ");
}
