https://chatgpt.com/share/6b1b07db-5dac-83ec-a746-8c78f60988b1




tokenService.ts
Code

authService.ts
Code

auth.ts
Code

errorHandler.ts
Code

Act as an application security reviewer. Below is the authentication code of a small
Express API that issues JWTs. Users have a role of USER or ADMIN; admin-only routes
create, edit and delete events.

Check for: password hashing parameters, JWT algorithm and expiry handling, secret
management, role checks that could be bypassed (e.g. role taken from the request
body at registration), user enumeration through error messages or timing, missing
rate limiting, and anything that leaks internals in error responses.

For each issue: severity (critical/high/medium/low), how an attacker would exploit it in
one or two sentences, and the minimal code fix. Tell me which issues are reasonable
to leave out of a take-home assignment, and why.

Application security review — Express JWT authentication
1. Executive summary
Your authentication implementation has a sound security foundation for a take-home assessment. Passwords are hashed with bcrypt, registration explicitly assigns the USER role, JWTs are cryptographically verified, and unexpected server errors are sanitized before being returned to clients.

I found no confirmed critical vulnerability or direct privilege-escalation path in the four supplied files. However, there are several security weaknesses and configuration-dependent risks worth addressing.

The most important areas are JWT secret validation, authentication rate limiting, user enumeration through timing, and continued authorization of revoked or demoted administrators.

Findings ranked by severity
ID	Finding	Severity	Confidence
AUTH-01	Weak JWT secret could enable administrator impersonation	Critical	Configuration dependent
AUTH-02	Missing authentication rate limiting	High	Not visible in supplied files
AUTH-03	Administrator privileges remain valid after demotion or deletion	High	Confirmed token behavior
AUTH-04	JWT expiry configuration is not validated at the service boundary	Medium	Configuration dependent
AUTH-05	Login exposes account existence through timing	Medium	Confirmed
AUTH-06	Registration explicitly reveals registered email addresses	Medium	Confirmed
AUTH-07	bcrypt silently truncates passwords beyond 72 bytes	Medium	Validation dependent
AUTH-08	JWT verification does not require an expiration claim	Medium	Conditional
AUTH-09	JWT algorithm is not explicitly restricted	Low	Confirmed hardening gap
AUTH-10	Concurrent registration can produce an unhandled database error	Low	Confirmed race
AUTH-11	Raw error logging may expose sensitive information	Low	Conditional
AUTH-12	JWT claim validation is permissive	Low	Confirmed hardening gap
Severity reflects the potential impact if the relevant prerequisites are present. Configuration-dependent risks should not be interpreted as demonstrated exploitable vulnerabilities.

2. Security controls already implemented correctly
These are meaningful security controls. I would not recommend replacing them unnecessarily.

3. Detailed security findings
AUTH-01 — JWT secret strength and management
(Critical if misconfigured)

Location: tokenService.ts:11,20

jwt.sign({ role }, env.jwtSecret, {
  subject: userId,
  expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
});
Both signing and verification rely on env.jwtSecret. Importing the secret from a centralized configuration module is good practice, but its strength and origin cannot be verified without config/env.ts.

Attack: If the secret is weak, predictable or committed to a public repository, an attacker could recover it and forge a correctly signed JWT containing the ADMIN role. This would grant access to event creation, modification and deletion.

Minimal fix: Validate the secret at application startup.

// config/env.ts
const jwtSecret = z.string()
  .min(32, 'JWT_SECRET must be at least 32 characters')
  .parse(process.env.JWT_SECRET);
Generate a cryptographically random secret:

openssl rand -hex 32
A minimum-length check is only a safeguard; it does not guarantee sufficient entropy.

Additionally:

Never provide a predictable fallback secret.
Exclude .env from version control.
Include only placeholders in .env.example.
Use different secrets for development, testing and production.
Take-home decision: Must address. Secure secret configuration is inexpensive and fundamental to JWT authentication. Automated secret rotation and a dedicated secrets manager can reasonably be omitted.

AUTH-02 — Authentication rate limiting
(High)

Location: authService.ts:29–49

Registration performs bcrypt hashing, while login performs bcrypt comparison for existing accounts. Neither service implements attempt throttling.

Rate limiting is normally implemented at the router or infrastructure level, so its absence from these service files does not establish that the application lacks it.

Attack: An attacker could repeatedly attempt passwords against known accounts, perform credential stuffing using previously leaked credentials, or exhaust server CPU through repeated bcrypt operations.

This is particularly relevant because bcryptjs is implemented in JavaScript. Its asynchronous interface yields execution but does not eliminate CPU consumption.

Minimal fix: Install express-rate-limit and apply it to authentication endpoints.

npm install express-rate-limit
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many attempts. Try again later.',
    },
  },
});

router.post('/login', authLimiter, loginController);
router.post('/register', authLimiter, registerController);
The threshold of 20 requests per 15 minutes is illustrative, not a universal production recommendation.

For production, supplement IP-based throttling with account-based throttling and configure Express's trust proxy setting correctly if deployed behind a reverse proxy.

Take-home decision: Should address. Basic in-memory rate limiting requires very little code. Distributed Redis-backed throttling, CAPTCHA and adaptive abuse detection can be omitted.

AUTH-03 — Stale administrator privileges and deleted accounts
(High if immediate revocation is required)

Location: tokenService.ts:22, auth.ts:14–22

return {
  userId: payload.sub,
  role: payload.role === 'ADMIN' ? 'ADMIN' : 'USER',
};
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== 'ADMIN') {
    return next(AppError.forbidden('Only admins can do this'));
  }
  next();
};
The authorization middleware trusts the role captured when the JWT was issued. It does not check whether the account still exists or whether its current database role remains ADMIN.

Attack: A former administrator can continue using an existing, unexpired administrator token after their database role has been changed to USER or their account has been deleted.

Stale authorization lifecycle
Illustrative scenario. The exposure lasts until the token expires unless authorization is revalidated.

This is not JWT signature bypass. It is an authorization freshness problem inherent in stateless role-bearing tokens.

Minimal fix: Check the current account and role in requireAuth.

import { prisma } from '../db/prisma';

export const requireAuth: RequestHandler =
  async (req, _res, next) => {
    try {
      const [scheme, token] =
        (req.headers.authorization ?? '').split(' ');

      const claims =
        scheme === 'Bearer' && token
          ? verifyToken(token)
          : null;

      if (!claims) {
        return next(
          AppError.unauthorized('Please log in to continue'),
        );
      }

      const user = await prisma.user.findUnique({
        where: { id: claims.userId },
        select: { id: true, role: true },
      });

      if (!user) {
        return next(
          AppError.unauthorized('Please log in to continue'),
        );
      }

      req.auth = {
        userId: user.id,
        role: user.role,
      };

      next();
    } catch (err) {
      next(err);
    }
  };
Your existing requireAdmin middleware can remain unchanged.

This adds one database lookup per authenticated request but eliminates reliance on stale role claims for subsequent requests. It does not revoke stolen tokens belonging to still-active accounts.

Take-home decision: Reasonable to defer conditionally. Your comments indicate administrators are created through a seed script. If the assessment has no role-management, account-deletion or session-revocation functionality, short-lived stateless tokens are a reasonable design. Document the limitation.

AUTH-04 — JWT expiry configuration and unit ambiguity
(Medium)

Location: tokenService.ts:13

expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
The TypeScript assertion does not validate the runtime value.

jsonwebtoken interprets numeric durations as seconds, while duration strings without explicit units are interpreted as milliseconds.

Configuration value	Interpretation
3600 (number)	1 hour
"3600" (string)	3.6 seconds before JWT timestamp rounding
"1h"	1 hour
"30d"	30 days
undefined	No expiration added
Environment variables are normally strings unless explicitly transformed.

Attack: An attacker who obtains a token can reuse it for the entire configured lifetime. An accidentally excessive or missing expiry extends that exposure. An incorrectly short expiry primarily causes an availability problem.

Minimal fix: Validate and convert the lifetime into numeric seconds during startup.

const jwtExpiresIn = z.coerce.number()
  .int()
  .min(60)
  .max(3600)
  .default(900)
  .parse(process.env.JWT_EXPIRES_IN_SECONDS);
return jwt.sign({ role }, env.jwtSecret, {
  subject: userId,
  algorithm: 'HS256',
  expiresIn: env.jwtExpiresIn,
});
This example defaults to 15 minutes and limits the configured lifetime to one hour.

Take-home decision: Must address. Explicit, validated expiry configuration is a basic authentication requirement. Refresh tokens and automatic renewal are optional.

AUTH-05 — Login user enumeration through timing
(Medium)

Location: authService.ts:45–48

const user = await prisma.user.findUnique({
  where: { email: input.email },
});

const valid = user
  ? await bcrypt.compare(input.password, user.passwordHash)
  : false;
The error message is identical for both failure cases, but the execution paths are not.

Login failure execution paths
Illustrative relative durations — not measured benchmarks

Nonexistent email Database lookup only

401 — Invalid email or password

Existing email, wrong password Lookup + bcrypt

bcrypt comparison

401 — Invalid email or password

Database lookup

Password verification

Attack: An attacker can compare response times across repeated failed login attempts to infer which email addresses belong to registered users. Those accounts can then be targeted with credential stuffing or phishing.

Your comment at line 47 is therefore only partially accurate:

// One message for both failures, so login cannot
// reveal which emails exist.
It prevents message-based enumeration, not timing-based enumeration.

Minimal fix: Perform bcrypt comparison even when the user does not exist, using a dummy hash with the same cost factor.

import { randomBytes } from 'node:crypto';

const BCRYPT_ROUNDS = 10;

const DUMMY_HASH = bcrypt.hashSync(
  randomBytes(32).toString('hex'),
  BCRYPT_ROUNDS,
);

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  const valid = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? DUMMY_HASH,
  );

  if (!user || !valid) {
    throw AppError.unauthorized(
      'Invalid email or password',
    );
  }

  return session(user);
}
Generate the dummy hash once at startup, not on every request.

This reduces the dominant timing difference, although it does not make the entire endpoint strictly constant-time.

Take-home decision: Should address. The fix is small and demonstrates awareness of timing side channels. Sophisticated timing analysis and statistically rigorous timing tests can be omitted.

AUTH-06 — Registration explicitly reveals existing accounts
(Medium)

Location: authService.ts:30–31

const existing = await prisma.user.findUnique({
  where: { email: input.email },
});

if (existing) {
  throw AppError.conflict(
    'EMAIL_TAKEN',
    'An account with this email already exists',
  );
}
Attack: An attacker can submit registration requests containing target email addresses and identify existing accounts through the 409 response and EMAIL_TAKEN error code.

This makes account enumeration possible even if the login timing vulnerability is fixed.

Minimal mitigation: Apply registration rate limiting and avoid unnecessarily specific responses.

However, changing the error message alone does not eliminate enumeration because successful and unsuccessful registrations still produce distinguishable responses.

A complete solution requires changing the registration flow, typically to an email-verification workflow that returns the same response for new and existing accounts:

res.status(202).json({
  message: 'If registration is available for this email, you will receive further instructions.',
});
The underlying workflow must also avoid exposing account existence through response timing or other observable behavior.

Your current registration service immediately issues a JWT. Consequently, complete registration-enumeration prevention is not a one-line fix without changing that API contract.

Take-home decision: Reasonable to leave out. Explicit duplicate-email errors are common in small APIs. If the assignment expects a 409 Conflict for duplicate registration, retain that behavior and document the privacy trade-off. Rate limiting is a sensible mitigation.

AUTH-07 — bcrypt password truncation at 72 bytes
(Medium if long passwords are accepted)

Location: authService.ts:37,46

passwordHash: await bcrypt.hash(
  input.password,
  BCRYPT_ROUNDS,
),
await bcrypt.compare(input.password, user.passwordHash)
bcrypt uses at most the first 72 bytes of a password. Additional bytes do not contribute to password verification.

The limit is measured in UTF-8 bytes, not JavaScript string length.

Password contents	UTF-8 size
72 ASCII characters	72 bytes
73 ASCII characters	73 bytes
36 occurrences of é	72 bytes
18 occurrences of 😀	72 bytes
19 occurrences of 😀	76 bytes
Attack: If a user registers a password exceeding 72 bytes, a different password sharing the same first 72 bytes can authenticate against the same hash. This does not make arbitrary accounts easy to compromise, but it silently weakens the expected password semantics.

Minimal fix: Enforce the byte limit in both registration and login validation.

const bcryptPassword = z.string().refine(
  password => Buffer.byteLength(password, 'utf8') <= 72,
  {
    message: 'Password must not exceed 72 UTF-8 bytes',
  },
);
Apply a suitable minimum password length during registration as well.

For an API with no MFA, a minimum of 15 characters is a reasonable security-oriented policy, provided it fits the assignment requirements.

Take-home decision: Should address. This is a known bcrypt limitation with a straightforward validation fix. Migrating to Argon2id solely to avoid this issue is unnecessary for the assignment.

Verification limitation: authSchemas.ts was not supplied, so the byte limit and minimum password length may already be enforced.

AUTH-08 — JWT verification does not require an expiration claim
(Medium, conditional)

Location: tokenService.ts:20–22

const payload = jwt.verify(
  token,
  env.jwtSecret,
) as jwt.JwtPayload;

if (typeof payload.sub !== 'string') return null;
jwt.verify() checks whether an expiration claim has expired when that claim exists. It does not automatically require every token to contain an exp claim.

Your own signing function should generate one when correctly configured.

Attack: A validly signed token without an expiration claim could remain usable indefinitely. This requires a signing misconfiguration, another token issuer sharing the secret, or some other means of obtaining such a signed token.

An ordinary attacker cannot simply remove exp from an existing token without invalidating its signature.

Minimal fix:

const payload = jwt.verify(token, env.jwtSecret, {
  algorithms: ['HS256'],
});

if (
  typeof payload === 'string' ||
  typeof payload.exp !== 'number' ||
  !Number.isFinite(payload.exp) ||
  typeof payload.sub !== 'string'
) {
  return null;
}
Take-home decision: Should address. Requiring the expiration claim costs only a few lines and strengthens the token contract.

AUTH-09 — JWT algorithm is not explicitly restricted
(Low)

Location: tokenService.ts:11,20

jwt.sign({ role }, env.jwtSecret, { ... });

jwt.verify(token, env.jwtSecret);
Signing defaults to HS256 in jsonwebtoken. With a symmetric secret, modern versions of the library generally restrict verification to compatible HMAC algorithms by default.

This is not a demonstrated alg: none vulnerability or an RSA/HMAC algorithm-confusion vulnerability.

Your implementation uses a symmetric secret, and the library already performs signature verification.

Attack: Accepting more algorithms than intended broadens the verification policy and can become dangerous if key types, library versions or token issuers change in the future. No direct signature bypass is demonstrated by the supplied code.

Minimal fix: Explicitly pin the algorithm on both operations.

jwt.sign({ role }, env.jwtSecret, {
  algorithm: 'HS256',
  subject: userId,
  expiresIn: env.jwtExpiresIn,
});
jwt.verify(token, env.jwtSecret, {
  algorithms: ['HS256'],
});
Take-home decision: Fix it. Although severity is low, the implementation cost is negligible. There is no requirement to switch to RS256 or asymmetric key infrastructure for a small, single-service API.

AUTH-10 — Concurrent registration race
(Low)

Location: authService.ts:30–38

Registration first checks whether an email exists and then creates the account in a separate database operation.

const existing = await prisma.user.findUnique({
  where: { email: input.email },
});

// ...

const user = await prisma.user.create({ ... });
Two simultaneous requests can both pass the existence check.

If the database has a unique email constraint, one request succeeds and the other raises a Prisma P2002 error. The current authentication service does not translate that exception into EMAIL_TAKEN.

Attack: An attacker could send concurrent registration requests for the same email, triggering unexpected database errors and unnecessary error logging. With a database uniqueness constraint, this does not create duplicate accounts or grant administrator privileges.

Minimal fix: Use the same database-driven uniqueness approach as your event service.

import { Prisma } from '@prisma/client';

export async function register(input: RegisterInput) {
  try {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await bcrypt.hash(
          input.password,
          BCRYPT_ROUNDS,
        ),
        role: 'USER',
      },
    });

    return session(user);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      throw AppError.conflict(
        'EMAIL_TAKEN',
        'An account with this email already exists',
      );
    }

    throw err;
  }
}
This assumes email is the only relevant user-controlled unique field. Otherwise, inspect the constraint metadata before mapping the error.

Take-home decision: Should address. You already implemented this pattern for event codes. Applying it consistently to registration is worthwhile.

AUTH-11 — Raw error logging and potential sensitive-data exposure
(Low)

Location: errorHandler.ts:32–33

console.error(err);

res.status(500).json({
  error: {
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong',
  },
});
The HTTP response is correctly sanitized. Stack traces, Prisma exception messages and SQL errors are not returned directly to the client.

The concern is server-side logging. Depending on the exception, logging the entire error object may expose database query arguments, personal information, filesystem paths or sensitive request values.

Attack: Someone with access to application logs could recover sensitive information if an exception contains credentials or other confidential data. The supplied code does not demonstrate that such data is currently present in logged errors.

Minimal fix: Log selected, non-sensitive error properties.

console.error({
  event: 'unhandled_error',
  type: err instanceof Error ? err.name : 'UnknownError',
  code:
    err instanceof Prisma.PrismaClientKnownRequestError
      ? err.code
      : undefined,
});
Import Prisma if using the example above.

For production, use structured logging with explicit redaction, request correlation IDs and restricted log access. Retain sufficient diagnostic information to investigate failures securely.

Take-home decision: Reasonable to defer advanced logging. console.error(err) is acceptable for a local assessment, but avoid logging request bodies, authorization headers, passwords or JWT secrets.

AUTH-12 — Permissive JWT claim validation
(Low)

Location: tokenService.ts:21–22

if (typeof payload.sub !== 'string') return null;

return {
  userId: payload.sub,
  role: payload.role === 'ADMIN' ? 'ADMIN' : 'USER',
};
The verifier accepts any string subject, including an empty string. It also silently converts every unexpected role value into USER.

The following describes the claim-validation logic assuming the token already has a valid signature and passes the library's other checks:

JWT claims	Current result
sub: "user-1", role: "ADMIN"	ADMIN
sub: "user-1", role: "USER"	USER
sub: "user-1", role: "INVALID"	USER
sub: "user-1" with missing role	USER
sub: "", role: "USER"	USER with empty ID
Missing sub	Rejected
Attack: A malformed but validly signed token could be accepted as an authenticated user. This is particularly relevant if another application shares the signing secret or issues tokens with a different claim structure.

Importantly, mapping unknown roles to USER does not itself create administrator privilege escalation.

Minimal fix: Reject malformed claims rather than silently normalizing them.

if (
  typeof payload === 'string' ||
  typeof payload.sub !== 'string' ||
  payload.sub.length === 0 ||
  typeof payload.exp !== 'number' ||
  (payload.role !== 'USER' && payload.role !== 'ADMIN')
) {
  return null;
}

return {
  userId: payload.sub,
  role: payload.role,
};
Take-home decision: Fix it. Strict claim validation is simple and removes unnecessary ambiguity at the authentication boundary.

4. Password hashing parameters: is bcrypt cost 10 sufficient?
Verdict: Acceptable baseline. Not a vulnerability by itself.

authService.ts:8 defines:

const BCRYPT_ROUNDS = 10;
Registration passes that value directly to bcrypt.hash() at line 37.

bcrypt generates a random salt automatically and stores the salt and cost factor within the resulting hash.

The cost parameter is logarithmic. Increasing it by one approximately doubles the computational work.

bcrypt relative computational cost
Normalized against your current cost factor of 10

Relative work factors, not measured execution times.

Parameter	Assessment
Hashing algorithm	bcrypt — acceptable
Cost factor	10 — acceptable minimum baseline
Salt generation	Automatically handled
Plaintext password storage	Not present
Password hash returned to client	Not present
Maximum password byte length	Requires verification
Minimum password length	Requires verification
Automatic rehashing when cost increases	Not implemented; optional
If your deployment hardware supports cost 12 without unacceptable authentication latency, it is worth considering.

const BCRYPT_ROUNDS = 12;
However, benchmark before changing it. Higher hashing costs also increase the resources consumed by abusive authentication requests.

For a new production system, Argon2id would be a strong alternative. For this assessment, bcrypt with cost 10, appropriate password validation and rate limiting is defensible.

Do not change the hashing algorithm merely to make the assessment appear more sophisticated.

5. Role checks and privilege-escalation review
Registration: secure against mass assignment
Location: authService.ts:33–38

const user = await prisma.user.create({
  data: {
    name: input.name,
    email: input.email,
    passwordHash: await bcrypt.hash(
      input.password,
      BCRYPT_ROUNDS,
    ),
    role: 'USER',
  },
});
This is correctly implemented.

Even if an attacker submits:

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "ExamplePassword123!",
  "role": "ADMIN"
}
The service explicitly persists role: 'USER'.

You also avoid spreading the entire registration input into the Prisma creation object, which prevents ordinary mass-assignment attacks.

JWT issuance: secure role source
Location: authService.ts:24–26

const session = (user: User) => ({
  token: signToken({
    userId: user.id,
    role: user.role as Role,
  }),
  user: toPublicUser(user),
});
The JWT role originates from the database user record, not directly from the request body.

Correct.

Middleware: secure role comparison
Location: auth.ts:22

if (req.auth?.role !== 'ADMIN') {
  return next(
    AppError.forbidden('Only admins can do this'),
  );
}
The exact comparison is fail-closed. A missing authentication context or an unexpected role does not grant access.

Correct.

Route-level authorization: not verified
The middleware is implemented correctly, but that does not prove every sensitive endpoint uses it.

Your event routes should follow this pattern:

router.post(
  '/',
  requireAuth,
  requireAdmin,
  createEventController,
);

router.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  updateEventController,
);

router.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  deleteEventController,
);
Expected authorization flow
<svg viewBox="0 0 340 270" width="100%" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="8" width="195" height="37" rx="6" stroke="currentColor" stroke-opacity=".4" fill="#64748b" fill-opacity=".08" /><text x="107" y="31" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Incoming request</text><path d="M107 45 V65" stroke="currentColor" stroke-opacity=".5" /><rect x="10" y="65" width="195" height="44" rx="6" stroke="#64748b" fill="#64748b" fill-opacity=".08" /><text x="107" y="82" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">requireAuth</text><text x="107" y="98" font-size="10" text-anchor="middle" fill="currentColor">Verify signature and claims</text><path d="M205 87 H230" stroke="#dc2626" /><rect x="230" y="65" width="103" height="44" rx="6" stroke="#dc2626" fill="#dc2626" fill-opacity=".07" /><text x="281" y="82" font-size="11" text-anchor="middle" font-weight="600" fill="#dc2626">401</text><text x="281" y="98" font-size="10" text-anchor="middle" fill="currentColor">Invalid token</text><path d="M107 109 V137" stroke="#16a34a" /><text x="118" y="126" font-size="10" fill="#16a34a">Valid</text><rect x="10" y="137" width="195" height="44" rx="6" stroke="#64748b" fill="#64748b" fill-opacity=".08" /><text x="107" y="154" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">requireAdmin</text><text x="107" y="170" font-size="10" text-anchor="middle" fill="currentColor">Role === ADMIN</text><path d="M205 159 H230" stroke="#dc2626" /><rect x="230" y="137" width="103" height="44" rx="6" stroke="#dc2626" fill="#dc2626" fill-opacity=".07" /><text x="281" y="154" font-size="11" font-weight="600" text-anchor="middle" fill="#dc2626">403</text><text x="281" y="170" font-size="10" text-anchor="middle" fill="currentColor">Not an admin</text><path d="M107 181 V210" stroke="#16a34a" /><text x="118" y="198" font-size="10" fill="#16a34a">ADMIN</text><rect x="10" y="210" width="195" height="44" rx="6" stroke="#16a34a" fill="#16a34a" fill-opacity=".08" /><text x="107" y="228" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Event controller</text><text x="107" y="243" font-size="10" text-anchor="middle" fill="currentColor">Authorized operation</text></svg>
Severity if a middleware is missing: Critical or High, depending on whether the endpoint permits unauthenticated or merely unauthorized modification.

Also verify whether your addSeats endpoint is administrator-only. Unauthorized access to that operation could compromise the inventory guarantees established in your booking service.

Finally, inspect the administrator seed script for hardcoded or publicly documented credentials that might accidentally be deployed outside development.

6. Error response security
Your error handler is generally well designed.

Error category	Returned information	Assessment
Invalid JWT	Generic authentication message	Secure
Invalid credentials	Generic login failure	Secure message
Non-admin request	Generic authorization failure	Secure
Invalid JSON	Generic parsing error	Secure
Zod validation error	Field paths and validation messages	Generally safe
Unexpected Prisma error	Generic 500 response	Secure
Unexpected exception	Generic 500 response	Secure
Duplicate email	Explicit account-existence information	Enumeration risk
Custom AppError	Message and optional details	Depends on construction
One conditional concern remains at errorHandler.ts:24:

error: {
  code: err.code,
  message: err.message,
  ...(err.details ? { details: err.details } : {}),
},
The handler assumes that every AppError contains client-safe information.

That is a reasonable architectural contract, but developers must not wrap raw database exceptions, stack traces or sensitive objects in AppError.details.

Similarly, Zod validation messages should not interpolate submitted passwords or other secrets.

Verdict: No confirmed internal-information disclosure through unexpected HTTP error responses. No redesign needed.

7. Recommended consolidated JWT implementation
Rather than applying the JWT changes individually, I would replace your existing tokenService.ts with the following small, hardened implementation.

import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type Role = 'USER' | 'ADMIN';

export interface AuthClaims {
  userId: string;
  role: Role;
}

const JWT_ALGORITHM = 'HS256' as const;

export function signToken({
  userId,
  role,
}: AuthClaims): string {
  return jwt.sign(
    { role },
    env.jwtSecret,
    {
      algorithm: JWT_ALGORITHM,
      subject: userId,
      expiresIn: env.jwtExpiresIn,
    },
  );
}

export function verifyToken(
  token: string,
): AuthClaims | null {
  try {
    const payload = jwt.verify(
      token,
      env.jwtSecret,
      {
        algorithms: [JWT_ALGORITHM],
      },
    );

    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      typeof payload.exp !== 'number' ||
      !Number.isFinite(payload.exp) ||
      (payload.role !== 'USER' &&
        payload.role !== 'ADMIN')
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      role: payload.role,
    };
  } catch {
    return null;
  }
}
This assumes env.jwtExpiresIn has been validated and converted to a number of seconds at startup.

The implementation adds:

Explicit algorithm pinning.
Mandatory expiration claims.
Strict role validation.
Nonempty subject validation.
Removal of unchecked TypeScript assertions.
Issuer and audience validation can also be added using issuer and audience options on both signing and verification. These become more important when multiple applications or services participate in authentication. They are optional for an isolated API with its own dedicated signing secret.

8. Security regression tests worth adding
For a take-home assessment, a small set of meaningful security integration tests is more valuable than an elaborate authentication architecture.

Test	Expected result
Register with role: "ADMIN"	Rejected by validation or registered as USER
USER attempts event creation	403
USER attempts event modification	403
USER attempts event deletion	403
Unauthenticated event mutation	401
Tampered JWT	401
Expired JWT	401
Unsigned JWT	401
Validly signed JWT without expiry	401 after fix
Validly signed JWT with invalid role	401 after fix
Wrong password	401
Unknown email	Same 401 response as wrong password
Password exceeding 72 UTF-8 bytes	400 after validation fix
Excessive authentication attempts	429 after rate limiting
Concurrent duplicate registration	One success, one 409
Unexpected database exception	Generic 500 without stack trace
Demoted administrator presents old token	403 if database role revalidation is implemented
For unauthorized event mutations, also assert that the database remains unchanged. This demonstrates that authorization is enforced before the controller performs its write.

9. What I would fix before submitting
Security submission checklist
of complete

[Copy checklist]

Features reasonable to omit from a take-home
Feature	Reason for omission
Refresh-token rotation	Short-lived access tokens are sufficient for demonstrating authentication
JWT revocation infrastructure	Adds persistent session state and lifecycle complexity
Asymmetric JWT signing	HS256 is suitable for a single trusted backend
Redis-backed rate limiting	In-memory throttling is sufficient for a single-instance assessment
MFA	Requires additional enrollment and recovery workflows
Email verification	Requires external email infrastructure and changes registration semantics
Complete registration enumeration prevention	Conflicts with immediate registration and explicit duplicate-email responses
Automated secret rotation	Deployment infrastructure concern
Argon2id migration	Existing bcrypt implementation is acceptable
Advanced security monitoring	Disproportionate to the assignment's scope
Document these limitations rather than claiming that the application is production-ready.

10. Final assessment
Security area	Verdict
Password hashing algorithm	Good
Password hashing cost	Acceptable
Password validation	Unverified
JWT signature verification	Good
JWT algorithm restrictions	Minor hardening needed
JWT expiration	Configuration and claim validation needed
Secret management	Unverified — potentially critical
Registration privilege escalation	Correctly prevented
Role-based authorization	Correct middleware implementation
Authorization freshness	Limited by token lifetime
User enumeration resistance	Incomplete
Brute-force protection	Unverified
HTTP error sanitization	Good
My assessment: this is a solid authentication implementation for a take-home assignment, but it needs several inexpensive security improvements before submission.

The strongest aspects are explicit role assignment during registration, cryptographic JWT verification, exact administrator-role checks and sanitized unexpected error responses.

The weakest confirmed aspects are the login timing discrepancy, permissive JWT claim validation and reliance on potentially stale authorization claims.

I would prioritize secret and expiry validation, basic authentication rate limiting, strict JWT verification and the dummy bcrypt comparison. These changes demonstrate practical application security awareness without overengineering the project.

Review limitations: I inspected all four uploaded authentication files but did not execute the application or perform penetration testing. The environment configuration, authentication validation schemas, route definitions, administrator seed script, dependency versions and deployment configuration were not supplied. Consequently, weak secrets, missing rate limiting, missing route authorization and inadequate password validation remain conditional findings rather than confirmed vulnerabilities. The proposed code changes are illustrative and have not been compiled against your project.

Review this REST API design for a ticket booking system as if you were approving it
in a code review. Endpoints are mounted at /api/auth, /api/events and /api/bookings;
errors use the shape { error: { code, message, details? } }.

Comment on: status codes (400 vs 409 vs 422, 401 vs 403, 404 for resources owned by
others), resource naming, idempotency of cancel, validation messages, pagination
for listing, and whether money stored as integer cents is exposed sensibly.
Give a short verdict per endpoint: keep / change (with the change).
REST API design review — Event Ticket Booking API
Verdict: Approve with minor changes. The resource structure, business-error handling and separation of authentication, events and bookings are appropriate for a small REST API. I would focus on consistent HTTP semantics, cancellation behavior and a clearly documented response contract rather than redesigning the API.

The review below uses your previously supplied service implementations and the three specified mount paths. Since the actual router and controller definitions have not been supplied, individual endpoint paths and success status codes are assumed recommendations, not verified implementation details.

1. Endpoint-by-endpoint verdict
Method and endpoint

Recommended success

Verdict

POST /api/auth/register

201 Created

Keep. Return public user data and JWT.

POST /api/auth/login

200 OK

Keep. Return JWT and public user data.

GET /api/events

200 OK

Change. Add pagination and deterministic ordering.

GET /api/events/:id

200 OK

Keep. Return 404 for missing events.

POST /api/events

201 Created

Keep. Return created event and Location header.

PATCH /api/events/:id

200 OK

Keep. Use PATCH for partial updates.

DELETE /api/events/:id

204 No Content

Change. Define deletion policy for existing bookings.

POST /api/events/:id/seats

200 OK

Keep. Document that this increments inventory and is not idempotent.

POST /api/bookings

201 Created

Keep. Accept eventId and tickets.

GET /api/bookings

200 OK

Change. Paginate and return only the authenticated user's bookings.

POST /api/bookings/:id/cancel

200 OK

Keep. Explicit cancellation is appropriate for a booking lifecycle transition.

If you currently use POST /api/events/:id/bookings instead of POST /api/bookings, that is equally defensible. Choose one canonical creation endpoint rather than supporting both unnecessarily.

2. HTTP status codes
400 vs 409 vs 422
I recommend using 400 for request validation failures and 409 for conflicts with current resource state. You do not need to introduce 422 solely to make the API appear more RESTful.

Scenario

Status

Error code

Malformed JSON

400

INVALID_JSON

Missing required field

400

VALIDATION_ERROR

Fractional ticket quantity

400

VALIDATION_ERROR

Zero or negative tickets

400

VALIDATION_ERROR

Invalid date format

400

VALIDATION_ERROR

Duplicate event code

409

EVENT_CODE_TAKEN

Duplicate registration email

409

EMAIL_TAKEN

Insufficient available seats

409

NOT_ENOUGH_SEATS

Event already started

409

EVENT_ALREADY_STARTED

Booking already cancelled

409

ALREADY_CANCELLED

Event has existing bookings and cannot be deleted

409

EVENT_HAS_BOOKINGS (proposed)

Missing or deleted event

404

Your not-found code

Rate limit exceeded

429

TOO_MANY_REQUESTS

Unexpected server failure

500

INTERNAL_ERROR

Your existing error handler maps Zod validation failures to 400, which is a perfectly reasonable convention. 
errorHandler.ts

When would 422 be appropriate? When the request is syntactically valid but its instructions are semantically invalid. For example, a negative ticket quantity in otherwise valid JSON could reasonably return 422.

However, either convention works. Consistency matters more than distinguishing every possible validation category.

401 vs 403
Scenario

Status

Missing JWT

401

Expired JWT

401

Invalid or tampered JWT

401

Incorrect login credentials

401

Authenticated USER attempts an admin operation

403

Authenticated user lacks permission to perform an operation

403

Your requireAuth and requireAdmin middleware already make this distinction correctly. 
auth.ts

One small improvement is to include a WWW-Authenticate: Bearer header when rejecting authentication on protected endpoints.

404 vs 403 for another user's booking
Recommended change: return 404 for bookings belonging to another user.

Your current cancellation service returns 403 for an existing booking owned by someone else and 404 for a nonexistent booking. This reveals whether a particular booking ID exists. 
bookingService.ts

Current behavior

Booking does not exist
404
Booking belongs to someone else
403
Reveals resource existence.

Recommended behavior

Booking does not exist
404
Booking belongs to someone else
404
Conceals resource existence.

Minimal service change:

if (!booking || booking.userId !== userId) {
  throw AppError.notFound('Booking');
}

if (count === 0) {
  if (booking.status === 'CANCELLED') {
    throw alreadyCancelled();
  }

  throw eventStarted();
}

Retain the ownership condition in the original guarded update.

Returning 403 is not inherently incorrect, but 404 is preferable for private, user-owned resources. For public events that only administrators can modify, 403 remains appropriate.

3. Resource naming and HTTP methods
Your three mount paths are sensible.

Design

Verdict

Reason

/api/auth

Keep

Conventional authentication namespace

/api/events

Keep

Plural resource noun

/api/bookings

Keep

Plural resource noun

/api/events/:id

Keep

Individual resource

/api/events?category=music

Keep

Query parameters for filtering

/api/events/search

Prefer changing

Search can be handled by the collection endpoint

/api/bookings/me

Prefer changing

The authenticated identity already determines ownership

/api/bookings/:id/cancel

Keep

Explicit business operation

/api/events/:id/seats

Keep

Inventory-related subresource

PATCH vs PUT
Your event update service accepts partial fields and conditionally updates the ticket price. 
eventService.ts

Therefore:

PATCH /api/events/123
Content-Type: application/json

{
  "ticketPrice": 25.50
}
is more appropriate than PUT, which conventionally represents replacement of a resource's state.

Avoid generic booking updates
I would not expose a general-purpose booking update endpoint that allows clients to set arbitrary fields such as status, tickets, userId or totalPrice.

An explicit cancellation endpoint makes the permitted state transition clear and preserves your transactional business rules.

4. Cancellation and idempotency
Your current cancellation implementation is idempotent in its state-changing effect, even though repeated requests return different HTTP responses.

The first request changes the status to CANCELLED and restores seats. Subsequent requests cannot restore seats again because the guarded update requires status: 'CONFIRMED'. 
bookingService.ts

Repeated cancellation behavior

Different response codes, identical final resource state.
There are three defensible cancellation contracts:

Design

First request

Repeated request

POST cancel with strict lifecycle validation

200

409

POST cancel with retry-friendly semantics

200

200

DELETE booking with cancellation semantics

204

204 or 404

My recommendation for your assessment: retain POST /api/bookings/:id/cancel with 409 on repeated cancellation.

Your explicit business requirement states that a booking cannot be cancelled twice. Returning ALREADY_CANCELLED communicates that rule clearly.

In a production API, returning the existing cancelled booking with 200 can make network retries easier to handle.

Booking creation is a separate idempotency concern
Unlike cancellation, booking creation can produce duplicate purchases when a client retries a successful request after losing the response.

Your guarded update prevents overselling, but it does not prevent duplicate bookings when enough seats remain.

An Idempotency-Key header backed by a database uniqueness constraint would address this.

Take-home decision: reasonable to omit idempotency keys, provided you document that booking creation is not idempotent.

5. Error response structure and validation messages
Verdict: Keep your existing error envelope.

{
  "error": {
    "code": "NOT_ENOUGH_SEATS",
    "message": "Only 2 seats left for this event"
  }
}

This provides a stable machine-readable error code and a human-readable explanation.

Your current error handler already distinguishes validation failures, application errors, malformed JSON and unexpected exceptions. 
errorHandler.ts

Validation error improvements
Your Zod error mapping returns individual field paths and messages. This is useful for frontend form validation.

A suitable response would be:

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "path": "tickets",
        "message": "Number of tickets must be a whole number"
      }
    ]
  }
}

I would make the top-level validation message consistent rather than dynamically selecting the first validation issue.

message: 'Request validation failed',
details: err.issues.map(issue => ({
  path: issue.path.join('.'),
  message: issue.message,
})),

This is a minor improvement, not a blocker.

Make business errors more useful to clients
Your insufficient-seat error currently embeds the remaining inventory in a human-readable string. 
bookingService.ts

Consider exposing it as structured data:

{
  "error": {
    "code": "NOT_ENOUGH_SEATS",
    "message": "Only 2 seats left for this event",
    "details": {
      "requested": 5,
      "available": 2
    }
  }
}

A frontend should not need to parse English sentences to determine how many tickets remain.

Document that this availability is a snapshot, not a guarantee that the seats will remain available for another request.

Error design verdict
Aspect

Verdict

Stable error codes

Keep

Human-readable messages

Keep

Field-level validation details

Keep

Generic unexpected 500 response

Keep

First validation issue as top-level message

Minor change

Structured business-error details

Recommended

Raw database errors or stack traces

Never expose

There is no need to migrate to RFC 9457 Problem Details for this assignment. Your existing envelope is adequate.

6. Pagination and collection endpoints
Verdict: Change both event and booking listings.

Your current event listing uses an unbounded findMany() ordered by event date. The user booking listing similarly retrieves all bookings ordered by booking date. 
eventService.ts
bookingService.ts

This works with small datasets but becomes increasingly expensive as records accumulate.

Recommended request
GET /api/events?page=1&limit=20&category=music
Recommended response
{
  "data": [
    {
      "id": "event-123",
      "code": "EVT001",
      "name": "Live Concert",
      "ticketPrice": 25.50,
      "seatsAvailable": 100
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 43,
    "totalPages": 3,
    "hasNextPage": true
  }
}

The response above is abbreviated for illustration.

Pagination behavior example
43 matching events
20
Request
GET /api/events?page=1&limit=20

Prisma skip
0

Prisma take
20

Records returned
20

Page 1 of 3
Minimal implementation
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const skip = (page - 1) * limit;

const [events, total] = await prisma.$transaction([
  prisma.event.findMany({
    where,
    skip,
    take: limit,
    orderBy: [
      { dateTime: 'asc' },
      { id: 'asc' },
    ],
  }),
  prisma.event.count({ where }),
]);

return {
  data: events.map(toEventDto),
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
  },
};

Also bound the maximum page or calculated offset to avoid excessively large database offsets.

Important implementation details:

Apply identical filters to the data query and count query.

Include id as a secondary ordering field to make ordering deterministic when timestamps match.

Return 200 with an empty array when no records match.

Apply userId to both the booking list and booking count queries.

Reuse the same pagination contract across collection endpoints.

Offset pagination is sufficient for this assessment. Cursor-based pagination is preferable for large, frequently changing datasets but introduces unnecessary complexity here.

Small temporal inconsistency
Your event search uses:

dateTime: { gte: from }

while booking eligibility uses:

dateTime: { gt: now }

Consequently, an event exactly at its start time can appear in the upcoming-event listing but cannot be booked. 
eventService.ts
bookingService.ts

If the listing promises strictly upcoming events, use:

dateTime: {
  gt: now,
  ...(q.from ? { gte: q.from } : {}),
  ...(q.to ? { lte: q.to } : {}),
},

This preserves inclusive user-specified date filters while excluding events that have already started.

7. Money representation
Verdict: Keep integer cents internally. Your external representation is acceptable, with minor documentation improvements.

Your event DTO converts ticketPriceCents using fromCents(), and the booking DTO similarly converts totalPriceCents to totalPrice. 
eventService.ts
bookingService.ts


External representation options
Representation

Example

Assessment

Decimal JSON number

"totalPrice": 59.97

Simple and frontend-friendly

Decimal string

"totalPrice": "59.97"

Preserves exact decimal representation

Integer minor units

"totalPriceCents": 5997

Unambiguous arithmetic

Money object

"totalPrice": {"amount": 5997, "currency": "USD"}

Stronger financial API contract

For a small ticket-booking API, retain decimal JSON numbers.

Document that:

Prices are expressed in major currency units.

The API uses a fixed, explicitly specified currency.

Monetary inputs support at most two decimal places for a currency with two minor-unit digits.

All authoritative calculations happen on the server using integer minor units.

Clients should not independently calculate authoritative booking totals.

JSON numbers do not preserve trailing zeros: 25.50 may serialize as 25.5. This is not a monetary error. Formatting belongs to the presentation layer.

Historical booking price ambiguity
Your booking DTO includes both the stored booking total and the current event DTO.

After an event price changes, a response could contain:

{
  "tickets": 3,
  "totalPrice": 45,
  "event": {
    "ticketPrice": 25
  }
}

This is technically correct but potentially confusing because the nested event price is current, while the booking total is historical.

A clearer response would be:

{
  "tickets": 3,
  "unitPriceAtBooking": 15,
  "totalPrice": 45,
  "currency": "USD",
  "event": {
    "ticketPrice": 25
  }
}

The currency here is illustrative; use your application's actual currency.

Because your pricing rule is simply unit price multiplied by tickets, you can derive the historical unit price from the stored total without adding another database column:

unitPriceAtBooking: fromCents(
  b.totalPriceCents / b.tickets,
),

This assumes valid positive ticket quantities and no discounts, taxes or booking fees.

Take-home decision: optional improvement. The stored historical total already satisfies the core requirement.

I cannot verify the actual rounding and precision behavior of your money utilities because their implementations were not supplied.

8. Additional HTTP semantics worth checking
Concern

Recommendation

Priority

Successful creation

Return 201 and a Location header when a corresponding resource URI exists

Medium

Successful deletion

Return 204 with no response body

Medium

Successful partial update

Return 200 with updated representation

Medium

Empty collections

Return 200 with an empty array

Medium

Event deletion with bookings

Reject with 409 or implement a documented archival policy

High

Authentication responses

Include Cache-Control: no-store

Medium

Private booking responses

Prefer Cache-Control: no-store

Medium

API versioning

/api is sufficient; /api/v1 is optional

Low

OpenAPI documentation

Document request schemas, responses and error codes

Recommended

One particular concern is event deletion: your event service performs a hard delete. For a ticketing system, deletion should not silently destroy confirmed booking history unless that is an explicitly accepted business policy.

9. Final code-review checklist
API review checklist
5 of 13

Use 400 consistently for request validation
Keep

Use 409 for resource-state conflicts
Keep

Distinguish 401 from 403
Keep

Return 404 for another user's private booking
Change

Retain atomic cancellation and document repeated requests
Keep

Add bounded pagination to both collection endpoints
Change

Add deterministic secondary sorting
Change

Align upcoming-event and booking start-time boundaries
Change

Define deletion policy for events with bookings
Change

Keep integer cents internally and document external currency
Keep

Document stable error codes and response schemas
Document

Add booking creation idempotency keys
Optional

Add cursor pagination and API versioning
Optional
Final approval verdict
Review area

Decision

Resource naming

Approve

HTTP methods

Approve

Status code conventions

Approve

Error response contract

Approve

Cancellation semantics

Approve

Private resource ownership responses

Minor change

Collection pagination

Change

Money representation

Approve with documentation

Event deletion semantics

Requires policy clarification

I would approve this API design for a take-home assessment after minor revisions.

The most valuable changes are bounded pagination, concealing the existence of other users' bookings, consistent start-time boundaries and an explicit event deletion policy.

I would not require cursor pagination, API versioning, a new error standard, a dedicated money object or persistent idempotency infrastructure. Those are reasonable production enhancements but disproportionate to this assignment.

Review limitations: the endpoint paths, success response codes and response envelopes in the recommendations are proposed conventions. I have reviewed the previously supplied services, authentication middleware and error handler, but cannot verify the actual route registration, controller responses, HTTP headers, money conversion utilities or complete API contract without those files. No integration tests were executed.





