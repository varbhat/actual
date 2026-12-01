// Version helpers (pure; kept apart from the service-worker module for tests).
function parse(v: string) {
  return v
    .replace(/^v/, '')
    .split('+')[0]
    .split('.')
    .map(n => parseInt(n, 10));
}

/** Semantic-version compare (`v` prefix and `+build` metadata ignored). */
export function cmpSemanticVersion(a: string, b: string) {
  const x = parse(a);
  const y = parse(b);
  return (
    (x[0] ?? 0) - (y[0] ?? 0) ||
    (x[1] ?? 0) - (y[1] ?? 0) ||
    (x[2] ?? 0) - (y[2] ?? 0)
  );
}

export function isOutdated(current: string, latest: string) {
  if (latest === 'unknown' || !/^\d/.test(current.replace(/^v/, ''))) {
    return false;
  }
  return cmpSemanticVersion(current, latest) < 0;
}
