const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS_PER_IP_EMAIL = 5;
const MAX_ATTEMPTS_PER_IP = 15;

const globalForRateLimit = globalThis;
const attemptsStore =
  globalForRateLimit.__alshaaliLoginAttempts ?? new Map();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.__alshaaliLoginAttempts = attemptsStore;
}

function pruneExpired(now) {
  for (const [key, entry] of attemptsStore.entries()) {
    if (entry.resetAt <= now) {
      attemptsStore.delete(key);
    }
  }
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

function getBucket(key, now) {
  const existing = attemptsStore.get(key);
  if (!existing || existing.resetAt <= now) {
    return { count: 0, resetAt: now + WINDOW_MS };
  }
  return existing;
}

export function checkLoginRateLimit(ip, email) {
  const now = Date.now();
  pruneExpired(now);

  const normalizedEmail = (email || "").trim().toLowerCase();
  const ipKey = `ip:${ip}`;
  const comboKey = `ip_email:${ip}:${normalizedEmail}`;

  const ipBucket = getBucket(ipKey, now);
  const comboBucket = getBucket(comboKey, now);

  if (comboBucket.count >= MAX_ATTEMPTS_PER_IP_EMAIL) {
    const retryAfterSeconds = Math.max(1, Math.ceil((comboBucket.resetAt - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  if (ipBucket.count >= MAX_ATTEMPTS_PER_IP) {
    const retryAfterSeconds = Math.max(1, Math.ceil((ipBucket.resetAt - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(ip, email) {
  const now = Date.now();
  const normalizedEmail = (email || "").trim().toLowerCase();

  for (const key of [`ip:${ip}`, `ip_email:${ip}:${normalizedEmail}`]) {
    const bucket = getBucket(key, now);
    bucket.count += 1;
    attemptsStore.set(key, bucket);
  }
}

export function clearLoginAttempts(ip, email) {
  const normalizedEmail = (email || "").trim().toLowerCase();
  attemptsStore.delete(`ip_email:${ip}:${normalizedEmail}`);
}
