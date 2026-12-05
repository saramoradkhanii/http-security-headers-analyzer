
const SECURITY_HEADERS = {
  csp: "content-security-policy",
  hsts: "strict-transport-security",
  contentType: "x-content-type-options",
  frameOptions: "x-frame-options",
  referrer: "referrer-policy",
  permissions: "permissions-policy",
};

function analyzeSecurityHeaders(headers, protocol) {
  const results = [];

  // 1. Content Security Policy
  const csp = headers[SECURITY_HEADERS.csp];

  const cspDirectives = csp
    ? csp.toLowerCase().split(";").map((item) => item.trim())
    : [];

  const parsedDirectives = cspDirectives
    .filter(Boolean)
    .map((directive) => {
      const [name, ...sources] = directive.split(/\s+/);

      return {
        name,
        sources,
      };
    });

  const scriptDirective =
    parsedDirectives.find((item) => item.name === "script-src") ||
    parsedDirectives.find((item) => item.name === "default-src");

  const scriptSources = scriptDirective?.sources || [];

  const hasUnsafeScriptSource = scriptSources.some((source) =>
    ["'unsafe-inline'", "'unsafe-eval'", "*"].includes(source)
  );

  const cspIsWeak = Boolean(csp) &&
    (!scriptDirective || hasUnsafeScriptSource);

  results.push({
    name: "Content-Security-Policy",
    header: SECURITY_HEADERS.csp,
    status: !csp ? "missing" : cspIsWeak ? "weak" : "present",
    severity: !csp ? "high" : cspIsWeak ? "medium" : "info",
    value: csp || null,
    description: !csp
      ? "No Content Security Policy was found."
      : cspIsWeak
        ? "The CSP may have weak or missing script source restrictions."
        : "A CSP with recognized script source restrictions is configured.",
    recommendation: cspIsWeak
      ? "Restrict script sources and avoid unsafe-inline, unsafe-eval, and wildcard sources."
      : csp
        ? "Review the policy to ensure it restricts unsafe sources."
        : "Configure a Content Security Policy to help mitigate XSS.",
  });
   // 2. HTTP Strict Transport Security
  const hsts = headers[SECURITY_HEADERS.hsts];
  const isHttps = protocol === "https:";
  const maxAgeMatch = hsts?.match(/\bmax-age\s*=\s*(\d+)/i);
  const maxAge = maxAgeMatch ? Number(maxAgeMatch[1]) : null;
  const hstsIsStrong = maxAge !== null && maxAge >= 31536000;

  const hstsStatus = !isHttps
    ? "not_applicable"
    : !hsts
      ? "missing"
      : hstsIsStrong
        ? "present"
        : "weak";

  results.push({
    name: "Strict-Transport-Security",
    header: SECURITY_HEADERS.hsts,
    status: hstsStatus,
    severity:
      hstsStatus === "missing"
        ? "high"
        : hstsStatus === "weak"
          ? "medium"
          : "info",
    value: hsts || null,
    description: !isHttps
      ? "HSTS only applies to HTTPS responses."
      : !hsts
        ? "HSTS is not configured."
        : hstsIsStrong
          ? "HSTS has a max-age of at least one year."
          : "HSTS is missing a valid max-age or uses a max-age shorter than one year.",
    recommendation: hstsIsStrong
      ? "Review includeSubDomains and preload according to your deployment."
      : "Use max-age of at least 31536000 seconds.",
  });
  // 3. X-Content-Type-Options
  const contentType = headers[SECURITY_HEADERS.contentType];
  const contentTypeIsStrong = contentType?.toLowerCase() === "nosniff";

  results.push({
    name: "X-Content-Type-Options",
    header: SECURITY_HEADERS.contentType,
    status: !contentType ? "missing" : contentTypeIsStrong ? "present" : "weak",
    severity: !contentType ? "medium" : contentTypeIsStrong ? "info" : "medium",
    value: contentType || null,
    description: contentTypeIsStrong
      ? "MIME sniffing protection is enabled."
      : "The expected nosniff value was not found.",
    recommendation: "Set X-Content-Type-Options to nosniff.",
  });

   // 4. Clickjacking Protection
  const xFrameOptions = headers[SECURITY_HEADERS.frameOptions];

  const frameOptionsValue = xFrameOptions?.trim().toLowerCase();

  const frameOptionsIsValid = ["deny", "sameorigin"].includes(
    frameOptionsValue
  );

  const frameOptionsIsInvalid = Boolean(xFrameOptions) && !frameOptionsIsValid;

  const frameAncestorsDirective = parsedDirectives.find(
    (directive) => directive.name === "frame-ancestors"
  );

  const hasFrameAncestors =
    Boolean(frameAncestorsDirective) &&
    frameAncestorsDirective.sources.length > 0;

  const frameProtectionExists = frameOptionsIsValid || hasFrameAncestors;

  const clickjackingStatus = frameProtectionExists
    ? "present"
    : frameOptionsIsInvalid
      ? "weak"
      : "missing";

  results.push({
    name: "Clickjacking Protection",
    header: "x-frame-options / content-security-policy",
    status: clickjackingStatus,
    severity:
      clickjackingStatus === "missing"
        ? "high"
        : clickjackingStatus === "weak"
          ? "medium"
          : "info",
    value:
      xFrameOptions ||
      (hasFrameAncestors ? "frame-ancestors configured" : null),
    description:
      clickjackingStatus === "present"
        ? "A frame restriction policy was found."
        : clickjackingStatus === "weak"
          ? "X-Frame-Options contains an unrecognized value."
          : "No recognized frame restriction policy was found.",
    recommendation:
      "Configure X-Frame-Options as DENY or SAMEORIGIN, or use CSP frame-ancestors.",
  });
  // 5. Referrer Policy
  const referrer = headers[SECURITY_HEADERS.referrer];

  const allowedReferrerPolicies = [
    "no-referrer",
    "no-referrer-when-downgrade",
    "same-origin",
    "origin",
    "strict-origin",
    "origin-when-cross-origin",
    "strict-origin-when-cross-origin",
    "unsafe-url",
  ];

  const referrerPolicies = referrer
    ? referrer
        .split(",")
        .map((policy) => policy.trim().toLowerCase())
    : [];

  const validReferrerPolicies = referrerPolicies.filter((policy) =>
    allowedReferrerPolicies.includes(policy)
  );

  const effectiveReferrerPolicy =
    validReferrerPolicies.at(-1) || null;

  const referrerIsValid = effectiveReferrerPolicy !== null;

  results.push({
    name: "Referrer-Policy",
    header: SECURITY_HEADERS.referrer,
    status: !referrer
      ? "missing"
      : referrerIsValid
        ? "present"
        : "weak",
    severity: !referrer
      ? "medium"
      : referrerIsValid
        ? "info"
        : "medium",
    value: referrer || null,
    description: !referrer
      ? "No Referrer-Policy header was found."
      : referrerIsValid
        ? `The effective Referrer-Policy is ${effectiveReferrerPolicy}.`
        : "The header does not contain a recognized policy.",
    recommendation:
      "Consider strict-origin-when-cross-origin or a more restrictive policy.",
  });

  // 6. Permissions Policy
  const permissions = headers[SECURITY_HEADERS.permissions];

  results.push({
    name: "Permissions-Policy",
    header: SECURITY_HEADERS.permissions,
    status: permissions ? "present" : "missing",
    severity: permissions ? "info" : "low",
    value: permissions || null,
    description: permissions
      ? "A Permissions-Policy header was found."
      : "No Permissions-Policy header was found.",
    recommendation:
      "Restrict browser features that your application does not need.",
  });

  return results;
}

module.exports = { analyzeSecurityHeaders };
