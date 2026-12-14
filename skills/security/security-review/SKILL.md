---
name: security-review
description: Reviews application code and design for security — threat modelling, OWASP Top 10, authentication and authorization, secrets handling, input validation, dependencies, and payment or personal-data flows — and reports findings by severity with concrete fixes. Use for apps handling logins, payments, personal data or file uploads, before launch, or when asked for a security review, audit or threat model. Defensive review only.
license: MIT
---

# Security Review

## 1. Purpose

Find and fix the security weaknesses most likely to hurt users or the business before
attackers do, and leave the team with a prioritized, actionable report.

## 2. When to Use

- Before launching an app with accounts, payments, personal data, file uploads or admin features.
- "Security review / audit", "threat model", "is this secure?".
- After adding authentication, authorization, payments or third-party integrations.

## 3. When Not to Use

- Attacking systems you are not authorized to test; this skill is a defensive code and design review.
- Compliance certification work (SOC 2, PCI DSS audits) beyond technical findings.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Code and configuration | yes | project / `backend-code` / `frontend-code` | |
| Architecture / data flows | no | `api-contract`, docs | Otherwise derive them from the code. |
| Sensitive assets | no | user | Default: credentials, personal data, payment data, admin functions. |

## 5. Prerequisites

- Tools: code reading; a shell to run dependency audits (`npm audit`, `pip-audit`, etc.) and
  secret scanners if available.
- Never exfiltrate, print or transmit secrets you find; report their location only.

## 6. Execution Instructions

1. **Model the system.** Draw (in text) the data flows: clients, services, databases, third
   parties; mark trust boundaries and where sensitive data enters, is stored and leaves.
2. **Threat-model with STRIDE** at each boundary: spoofing, tampering, repudiation, information
   disclosure, denial of service, elevation of privilege. Note the top threats.
3. **Authentication**: password hashing (argon2id/bcrypt), MFA availability for admins, session
   handling (secure cookies, rotation on login, expiry), reset flows (single-use, expiring tokens),
   brute-force protection.
4. **Authorization**: object-level checks on every read/write (IDOR), function-level checks on
   admin routes, deny by default, tenant isolation.
5. **Input and output**: injection (SQL/NoSQL/command/template), XSS (output encoding, CSP),
   SSRF on URL fetches, path traversal on file access, file upload type/size validation,
   deserialization.
6. **Secrets and configuration**: no secrets in code, logs or client bundles; security headers;
   CORS not `*` with credentials; debug modes off; least-privilege cloud and database roles.
7. **Payments and personal data**: server-side price computation, webhook signature
   verification, card data handled only by the provider, personal data minimized and encrypted
   in transit (TLS) and at rest where required.
8. **Dependencies**: run the ecosystem's audit tool; flag known-vulnerable or abandoned packages.
9. **Logging and abuse**: security events logged (logins, permission denials) without sensitive
   data; rate limits on expensive and auth endpoints.
10. **Report and fix**: for each finding — title, severity (critical/high/medium/low, based on
    impact × exploitability), location, exploit scenario, fix. Fix critical/high issues when in
    scope; re-review the fix.

## 7. Best Practices

- Prioritize by real exploitability; a short list of real issues beats a long generic list.
- Prefer framework-provided protections over custom code.
- Recommend defence in depth for critical assets (validation + authorization + least privilege).

## 8. Common Mistakes

- Generic checklists with no evidence from the actual code.
- Missing object-level authorization because authentication "is handled by middleware".
- Rating every finding "critical".
- Printing discovered secrets in the report.

## 9. Expected Outputs

`security-report`: system/data-flow summary, top threats, findings table (severity, location,
scenario, fix, status), dependency audit result, and fixes applied.

## 10. Quality Checklist

- [ ] Data flows and trust boundaries are documented.
- [ ] Authentication, object-level authorization and session handling were checked in code.
- [ ] Injection, XSS, SSRF and file-handling risks were checked where applicable.
- [ ] No secrets in code, logs or client bundles (or their locations are reported, not printed).
- [ ] Dependency audit was run (or the reason it could not run is stated).
- [ ] Each finding has severity, location, scenario and fix; critical/high fixes were re-reviewed.

## 11. Examples

**Request:** "Review our e-commerce checkout for security before launch."

**Correct execution:** Data flow shows the cart total is sent from the browser to the order
endpoint (critical: price tampering) and the webhook handler skips signature verification
(high). Fix both, add tests, run `npm audit` (one moderate advisory, upgraded), check
order-history IDOR (protected). Report with 4 findings, 2 fixed.

**Incorrect execution:** Pasting the OWASP Top 10 list with "make sure to handle these".

## 12. References

- OWASP Top 10: https://owasp.org/Top10/
- OWASP Application Security Verification Standard: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- Microsoft STRIDE threat modelling: https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
