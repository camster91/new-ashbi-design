// Remembers where a visit started, so an enquiry can say how the person found
// the site. Kept in this tab only (sessionStorage) and sent only if the visitor
// submits a form. No cookies, no third parties.
const KEY = "lead-origin";
const clean = (value:string|null,max=60) =>
  (value ?? "").replace(/[^\w .:/-]/g, "").trim().slice(0, max);

export function describeOrigin(href:string,referrer:string):string {
  const url = new URL(href);
  const parts: string[] = [];
  const campaign = ["utm_source", "utm_medium", "utm_campaign"]
    .map(key => clean(url.searchParams.get(key)))
    .filter(Boolean)
    .join(" / ");
  if (campaign) parts.push(`Campaign: ${campaign}`);
  if (url.searchParams.has("gclid")) parts.push("Google ad");
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host && host !== url.hostname.replace(/^www\./, "")) parts.push(`Site: ${clean(host)}`);
  } catch {
    // No referrer: typed the address, opened a bookmark, or the app hid it.
  }
  if (!parts.length) parts.push("Typed the address or unknown");
  parts.push(`First page: ${clean(url.pathname, 100) || "/"}`);
  return parts.join(", ");
}

export function rememberOrigin() {
  try {
    if (!sessionStorage.getItem(KEY)) {
      sessionStorage.setItem(KEY, describeOrigin(window.location.href, document.referrer));
    }
  } catch {
    // Storage can be blocked; enquiries still work without an origin.
  }
}

export function leadOrigin() {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
