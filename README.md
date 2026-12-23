# Portfolio website

A portfolio built with Next.js 16, React 19, and Tailwind CSS 3.

## Requirements

Use Node.js 24 LTS (see `.nvmrc`) and npm. The project requires Node.js 22.13 or later.

## Development

```bash
npm ci
```

Copy `.env.example` to `.env.local` and configure the contact form:

- `RESEND_API_KEY`: your Resend API key.
- `FROM_EMAIL`: a sender email address on a domain verified with Resend, without a display name or angle brackets.

The website can build and run without these variables. The contact endpoint returns HTTP 503 until both are configured.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm audit --omit=dev
```

Next.js 16 no longer provides `next lint` or runs linting during builds, so run the lint command separately. Production builds download the Inter font through `next/font/google` and need access to Google Fonts.

## Production

```bash
npm ci
npm run lint
npm run build
npm start
```

Configure the same environment variables on the deployment platform. Redeploy after updating dependencies so the running website uses the patched version.
