export interface UrlFinding {
  id: string;
  label: string;
  severity: 'safe' | 'warn' | 'risk';
  detail: string;
}

export interface UrlAnalysisResult {
  valid: boolean;
  error?: string;
  normalizedUrl: string;
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  queryParams: Array<{ key: string; value: string }>;
  riskScore: number; // 0 (safe) to 100 (high risk)
  verdict: 'Low Risk' | 'Caution' | 'High Risk';
  findings: UrlFinding[];
}

const SUSPICIOUS_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'verification',
  'account',
  'update',
  'secure',
  'banking',
  'password',
  'reset',
  'confirm',
  'suspend',
  'wallet',
  'bonus',
  'free-gift',
  'claim',
  'urgent',
];

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'rb.gy',
  'shorturl.at',
]);

const RISKY_TLDS = new Set([
  '.xyz',
  '.top',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.click',
  '.zip',
  '.mov',
]);

function isIpv4Host(hostname: string): boolean {
  const parts = hostname.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function isIpv6Host(hostname: string): boolean {
  return hostname.startsWith('[') && hostname.endsWith(']');
}

/**
 * Safely analyzes a URL string purely as text using rule-based phishing
 * and structural heuristics without fetching the destination.
 */
export function analyzeUrl(rawInput: string): UrlAnalysisResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Please enter a URL to analyze.',
      normalizedUrl: '',
      protocol: '',
      hostname: '',
      port: '',
      pathname: '',
      queryParams: [],
      riskScore: 0,
      verdict: 'Low Risk',
      findings: [],
    };
  }

  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      error: 'That does not look like a valid URL. Try something like https://example.com/login.',
      normalizedUrl: trimmed,
      protocol: '',
      hostname: '',
      port: '',
      pathname: '',
      queryParams: [],
      riskScore: 0,
      verdict: 'Low Risk',
      findings: [],
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: true,
      normalizedUrl: parsed.href,
      protocol: parsed.protocol,
      hostname: parsed.hostname || '(none)',
      port: parsed.port,
      pathname: parsed.pathname,
      queryParams: [],
      riskScore: 85,
      verdict: 'High Risk',
      findings: [
        {
          id: 'non-http-scheme',
          label: `Unusual scheme (${parsed.protocol})`,
          severity: 'risk',
          detail: 'Links using non-HTTP(S) schemes can trigger scripts or external app handlers unexpectedly.',
        },
      ],
    };
  }

  const findings: UrlFinding[] = [];
  let score = 0;

  const hostname = parsed.hostname.toLowerCase();
  const fullLower = parsed.href.toLowerCase();

  // 1. Protocol safety
  if (parsed.protocol === 'https:') {
    findings.push({
      id: 'https',
      label: 'Encrypted HTTPS protocol',
      severity: 'safe',
      detail: 'Traffic between browser and server is encrypted with TLS.',
    });
  } else {
    score += 25;
    findings.push({
      id: 'http-insecure',
      label: 'Unencrypted HTTP protocol',
      severity: 'warn',
      detail: 'Plain HTTP lacks TLS encryption, making credentials and data vulnerable to interception.',
    });
  }

  // 2. IP-based host
  if (isIpv4Host(hostname) || isIpv6Host(hostname)) {
    score += 35;
    findings.push({
      id: 'ip-host',
      label: 'Raw IP address used as hostname',
      severity: 'risk',
      detail: 'Legitimate consumer sites almost always use a registered domain name instead of a bare IP address.',
    });
  }

  // 3. @ symbol userinfo redirect trick
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    score += 35;
    findings.push({
      id: 'at-symbol',
      label: 'Contains "@" authority trick',
      severity: 'risk',
      detail: 'Text before "@" in a URL can disguise the real destination domain that the browser actually visits.',
    });
  }

  // 4. Punycode / IDN homograph check
  if (hostname.includes('xn--')) {
    score += 30;
    findings.push({
      id: 'punycode',
      label: 'Punycode (xn--) international domain',
      severity: 'risk',
      detail: 'Punycode domains can visually mimic trusted brands using lookalike Unicode characters.',
    });
  }

  // 5. Subdomain depth
  const labels = hostname.split('.').filter(Boolean);
  if (!isIpv4Host(hostname) && labels.length >= 4) {
    const extra = labels.length >= 5 ? 25 : 15;
    score += extra;
    findings.push({
      id: 'deep-subdomains',
      label: `High subdomain depth (${labels.length} labels)`,
      severity: labels.length >= 5 ? 'risk' : 'warn',
      detail: 'Phishing links often prepend familiar brand names as subdomains before an unrelated root domain.',
    });
  }

  // 6. URL shortener
  if (SHORTENER_HOSTS.has(hostname)) {
    score += 20;
    findings.push({
      id: 'shortener',
      label: 'Shortened link masks true destination',
      severity: 'warn',
      detail: `${hostname} hides the final URL. Expand shortened links before entering sensitive info.`,
    });
  }

  // 7. Risky TLD
  const tldMatch = labels.length >= 2 ? `.${labels[labels.length - 1]}` : '';
  if (RISKY_TLDS.has(tldMatch)) {
    score += 18;
    findings.push({
      id: 'risky-tld',
      label: `Frequently abused TLD (${tldMatch})`,
      severity: 'warn',
      detail: `Domains ending in ${tldMatch} have a higher rate of disposable phishing campaigns.`,
    });
  }

  // 8. Non-standard port
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    score += 15;
    findings.push({
      id: 'custom-port',
      label: `Non-standard port (:${parsed.port})`,
      severity: 'warn',
      detail: 'Standard web apps usually serve on ports 80 or 443. Custom ports warrant extra caution.',
    });
  }

  // 9. Suspicious phishing keywords in host/path/query
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => fullLower.includes(kw));
  if (matchedKeywords.length >= 2) {
    score += 20;
    findings.push({
      id: 'keywords-multi',
      label: `Multiple sensitive keywords (${matchedKeywords.slice(0, 4).join(', ')})`,
      severity: 'warn',
      detail: 'Combining urgency or credential-related terms is a common social-engineering signal.',
    });
  } else if (matchedKeywords.length === 1) {
    score += 8;
    findings.push({
      id: 'keywords-one',
      label: `Sensitive keyword detected (${matchedKeywords[0]})`,
      severity: 'warn',
      detail: 'Verify the root domain carefully before signing in or submitting credentials.',
    });
  }

  // 10. Excessive URL length or heavy percent-encoding
  const encodedMatches = trimmed.match(/%[0-9a-fA-F]{2}/g) || [];
  if (trimmed.length > 100) {
    score += 12;
    findings.push({
      id: 'long-url',
      label: `Unusually long URL (${trimmed.length} chars)`,
      severity: 'warn',
      detail: 'Long URLs can push the suspicious portion of a link out of sight on mobile screens.',
    });
  }
  if (encodedMatches.length >= 4) {
    score += 15;
    findings.push({
      id: 'encoding',
      label: `Heavy percent-encoding (${encodedMatches.length} sequences)`,
      severity: 'warn',
      detail: 'Repeated encoded characters can obfuscate keywords or redirect targets.',
    });
  }

  // 11. Hyphen density in hostname
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    score += 12;
    findings.push({
      id: 'hyphens',
      label: `Many hyphens in domain (${hyphenCount})`,
      severity: 'warn',
      detail: 'Deceptive domains frequently stitch words together with hyphens (e.g., secure-bank-verify.com).',
    });
  }

  if (findings.length === 1 && findings[0].id === 'https') {
    findings.push({
      id: 'clean-structure',
      label: 'No suspicious heuristic flags triggered',
      severity: 'safe',
      detail: 'Domain structure, length, and encoding appear standard—always double-check the brand name.',
    });
  }

  const riskScore = Math.min(100, score);
  const verdict: UrlAnalysisResult['verdict'] =
    riskScore >= 50 ? 'High Risk' : riskScore >= 20 ? 'Caution' : 'Low Risk';

  const queryParams: Array<{ key: string; value: string }> = [];
  parsed.searchParams.forEach((value, key) => {
    queryParams.push({ key, value });
  });

  return {
    valid: true,
    normalizedUrl: parsed.href,
    protocol: parsed.protocol,
    hostname,
    port: parsed.port || (parsed.protocol === 'https:' ? '443' : '80'),
    pathname: parsed.pathname || '/',
    queryParams,
    riskScore,
    verdict,
    findings,
  };
}

// --- LSB Steganography pure byte helpers (unit-testable without DOM Canvas) ---

const MAGIC_BYTES = new Uint8Array([0x4a, 0x53, 0x54, 0x47]); // "JSTG"

/**
 * Encodes a payload byte array into the Least Significant Bits of RGB channels
 * inside an RGBA pixel buffer (skipping alpha so transparency never corrupts pixels).
 */
export function embedPayloadInRgba(
  rgba: Uint8ClampedArray,
  payload: Uint8Array
): Uint8ClampedArray {
  const pixelCount = Math.floor(rgba.length / 4);
  const capacityBytes = Math.floor((pixelCount * 3) / 8);
  const headerLength = MAGIC_BYTES.length + 4; // 4-byte magic + 4-byte uint32 BE length
  const totalBytes = headerLength + payload.length;

  if (totalBytes > capacityBytes) {
    throw new Error(
      `Message is too large for this image (${totalBytes} bytes needed, ${capacityBytes} bytes available).`
    );
  }

  const packet = new Uint8Array(totalBytes);
  packet.set(MAGIC_BYTES, 0);
  const view = new DataView(packet.buffer);
  view.setUint32(4, payload.length, false);
  packet.set(payload, headerLength);

  const output = new Uint8ClampedArray(rgba);
  let bitIndex = 0;

  for (let i = 0; i < output.length && bitIndex < totalBytes * 8; i++) {
    if (i % 4 === 3) continue; // skip alpha channel
    const byteIdx = bitIndex >> 3;
    const bitOffset = 7 - (bitIndex & 7);
    const bit = (packet[byteIdx] >> bitOffset) & 1;
    output[i] = (output[i] & 0xfe) | bit;
    bitIndex++;
  }

  return output;
}

/**
 * Extracts a previously embedded payload from RGB LSBs inside an RGBA buffer.
 */
export function extractPayloadFromRgba(rgba: Uint8ClampedArray): Uint8Array {
  const pixelCount = Math.floor(rgba.length / 4);
  const totalBitsAvailable = pixelCount * 3;
  const headerBytesLength = MAGIC_BYTES.length + 4;

  if (totalBitsAvailable < headerBytesLength * 8) {
    throw new Error('This image is too small to contain an embedded payload.');
  }

  const readByte = (byteIndex: number): number => {
    let val = 0;
    for (let b = 0; b < 8; b++) {
      const bitIndex = byteIndex * 8 + b;
      const rgbIndex = bitIndex;
      const pixel = Math.floor(rgbIndex / 3);
      const channel = rgbIndex % 3;
      const rgbaIdx = pixel * 4 + channel;
      val = (val << 1) | (rgba[rgbaIdx] & 1);
    }
    return val;
  };

  for (let i = 0; i < MAGIC_BYTES.length; i++) {
    if (readByte(i) !== MAGIC_BYTES[i]) {
      throw new Error('No encrypted hidden message found in this image.');
    }
  }

  const lenBytes = new Uint8Array(4);
  for (let i = 0; i < 4; i++) {
    lenBytes[i] = readByte(MAGIC_BYTES.length + i);
  }
  const payloadLength = new DataView(lenBytes.buffer).getUint32(0, false);

  const maxPayload = Math.floor(totalBitsAvailable / 8) - headerBytesLength;
  if (payloadLength === 0 || payloadLength > maxPayload) {
    throw new Error('Hidden payload header appears corrupted or incomplete.');
  }

  const payload = new Uint8Array(payloadLength);
  for (let i = 0; i < payloadLength; i++) {
    payload[i] = readByte(headerBytesLength + i);
  }
  return payload;
}

// --- Web Crypto AES-256-GCM helpers ---

const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const PBKDF2_ITERATIONS = 100_000;

async function deriveAesKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts plaintext UTF-8 message into [salt(16) | iv(12) | ciphertext+tag] bytes.
 */
export async function encryptMessageAes(message: string, password: string): Promise<Uint8Array> {
  if (!message.trim()) {
    throw new Error('Enter a secret message before encrypting.');
  }
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveAesKey(password, salt);

  const plaintext = new TextEncoder().encode(message);
  const cipherBuffer = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    plaintext
  );
  const cipherBytes = new Uint8Array(cipherBuffer);

  const combined = new Uint8Array(SALT_LENGTH + IV_LENGTH + cipherBytes.length);
  combined.set(salt, 0);
  combined.set(iv, SALT_LENGTH);
  combined.set(cipherBytes, SALT_LENGTH + IV_LENGTH);
  return combined;
}

/**
 * Decrypts [salt(16) | iv(12) | ciphertext+tag] bytes back into UTF-8 plaintext.
 */
export async function decryptMessageAes(combined: Uint8Array, password: string): Promise<string> {
  if (combined.length <= SALT_LENGTH + IV_LENGTH + 16) {
    throw new Error('Encrypted payload is invalid or truncated.');
  }
  if (!password) {
    throw new Error('Enter the password used to encrypt this message.');
  }

  const salt = combined.slice(0, SALT_LENGTH);
  const iv = combined.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const cipherBytes = combined.slice(SALT_LENGTH + IV_LENGTH);

  const key = await deriveAesKey(password, salt);
  try {
    const plainBuffer = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      cipherBytes as BufferSource
    );
    return new TextDecoder().decode(plainBuffer);
  } catch {
    throw new Error('Decryption failed — incorrect password or altered image data.');
  }
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
