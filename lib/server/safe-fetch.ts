import { lookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

const blocked = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) blocked.addSubnet(net, bits, "ipv4");

// Only global unicast IPv6 is allowed, which also shuts out mapped and translated IPv4 forms.
export function isPublicAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return !blocked.check(ip, "ipv4");
  if (version === 6) return /^[23]/.test(ip) && !/^2001:0?db8:|^2002:/i.test(ip);
  return false;
}

// Checking inside the socket's own lookup closes the DNS-rebinding gap between check and connect.
const guardedLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 4);
    if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) {
      return callback(new Error("blocked address"), "", 4);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

const MAX_BYTES = 1_000_000;

export async function fetchPublicPage(raw: string, redirects = 3): Promise<string> {
  const url = new URL(raw);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only web links are supported.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (url.port || url.username || (isIP(host) && !isPublicAddress(host))) throw new Error("That address is not allowed.");

  const { status, location, type, body } = await new Promise<{ status: number; location?: string; type: string; body: string }>(
    (resolve, reject) => {
      const request = (url.protocol === "https:" ? https : http).get(
        url,
        { lookup: guardedLookup, signal: AbortSignal.timeout(8000), headers: { "user-agent": "CalmStudy/1.0", accept: "text/html,text/plain" } },
        (res) => {
          const chunks: Buffer[] = [];
          let size = 0;
          res.on("data", (chunk: Buffer) => {
            size += chunk.length;
            if (size > MAX_BYTES) request.destroy(new Error("That page is too large."));
            else chunks.push(chunk);
          });
          res.on("end", () =>
            resolve({ status: res.statusCode ?? 0, location: res.headers.location, type: res.headers["content-type"] ?? "", body: Buffer.concat(chunks).toString("utf8") }),
          );
          res.on("error", reject);
        },
      );
      request.on("error", reject);
    },
  );

  if (status >= 300 && status < 400 && location) {
    if (!redirects) throw new Error("Too many redirects.");
    return fetchPublicPage(new URL(location, url).href, redirects - 1);
  }
  if (status !== 200) throw new Error(`The page answered with status ${status}.`);
  if (!/text\/(html|plain)/i.test(type)) throw new Error("That link is not a web page or text file.");
  return body;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function htmlToText(html: string): string {
  const main = html.match(/<(article|main)\b[\s\S]*<\/\1>/i)?.[0] ?? html;
  return main
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|nav|header|footer|aside|form)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|section)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (match, code: string) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return n <= 0x10ffff ? String.fromCodePoint(n) : match;
    })
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n\n")
    .trim();
}
