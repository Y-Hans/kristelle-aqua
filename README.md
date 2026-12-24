# Kristelle Aqua RO Water Systems

A Next.js App Router site with a public catalog, quote and service requests, annual contracts and a role-checked admin workspace. It uses TypeScript, Tailwind, a local shadcn/ui Button, Prisma, PostgreSQL, Auth.js credentials, bcrypt and Zod.

## Run this workspace on Windows

The development database is a separate PostgreSQL 18 cluster under `.local/db`, bound to 127.0.0.1 on port 55439. The local `.env` and `.local` directories are excluded from Git. Keep them private.

- Run `.\scripts\start-local.ps1` from PowerShell to start the cluster if needed and launch development mode. If a preview is already using port 3000, close that server first.
- Visit [the catalog](http://localhost:3000/products) or [admin sign-in](http://localhost:3000/admin/login). The first owner uses the address in `OWNER_EMAIL` or, if unset, `ADMIN_EMAIL`. The randomly generated local password is in `OWNER_PASSWORD` in `.env`.
- Stop the web server with Ctrl+C. To stop only this project’s database, run `& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D .local/db stop`.
- Stop other Next servers for this project before regenerating the Prisma client on Windows. Running instances can lock the query engine DLL.

## Install on a fresh machine

Use Node 24, npm and PostgreSQL. Copy `.env.example` to `.env`. Set the database connection, a canonical APP_URL without a trailing slash, a lowercase owner email and a unique password of 12–72 bytes. Generate independent, high-entropy values for AUTH_SECRET, LINK_SECRET and CRON_SECRET. Run the following once per secret.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

```sh
npm ci
npx prisma migrate deploy
npm run seed
npm run dev
```

The seed is idempotent and will not reset existing credentials. For local development, use `npm run seed -- --demo` to add four clearly named examples. The owner can archive all demos together under Products. Re-running the seed keeps archived products archived.

## Walkthrough

1. In Settings, review domestic prices, the visit fee, callout text and warranty. Fill the six industrial prices. Empty industrial prices show “Call for price” and cannot be sold.
2. Under Products, add a category or product, select pricing and add photo URLs or upload files. Add public or private fields. Saving a removed field archives the old value. Test the public page with a blank value.
3. Add a customer, then open their record and add a machine and contract. Use the purchase date for a free first year and choose ₹0 covered. After that contract ends, start a paid contract from the customer record.
4. Create a request in Bookings or through the public site. Staff confirm the slot and fee or record a new proposal and the customer’s subsequent telephone reply. A plan visit requires a verified serial. When marking complete, choose the payment and any applicable quota. Single repairs leave AMC quota untouched.
5. Use the Send buttons to open WhatsApp. The operator reviews and sends each message manually. The log records the handoff to WhatsApp. It cannot confirm delivery. Customer history links expire in 30 days and can be revoked in Digest.
6. Submit a renewal with the phone and serial on file. Staff confirm payment offline in Renewals. The price and plan benefits are copied at confirmation. An early renewal starts after the current inclusive end. A late one starts on the confirmation date and records the uncovered days.
7. Use Received quotes to review enquiries and record internal notes. Use Staff for employee accounts. Disabling an account or resetting its password invalidates its existing sessions.

## Calendar conventions

All contract and visit dates use PostgreSQL DATE. The date engine computes the IST calendar day, then performs arithmetic on UTC calendar components to preserve the literal stored date. An annual term ends the day before its anniversary. A 29 February start runs through 28 February the following year. Quarterly dates use the original anchor, clamp to month-end and cap the last visit at the inclusive contract end. Inner services are tracked separately from the four quarterly visits. The dashboard and digest activate scheduled contracts. Coverage checks also check the dates directly.

## Deployment checklist

- Provision PostgreSQL and set production environment variables in the hosting service. Apply both SQL migrations before serving requests. Use the non-demo seed once from a trusted environment. Remove the bootstrap password from hosted runtime settings after seeding. Build with `npm run build` and serve with `npm start` or deploy the Next project on Vercel.
- Set APP_URL to the HTTPS origin for private links. Set AUTH_URL if needed for the canonical sign-in origin. Place the app behind a trusted proxy that overwrites the client IP header and validates Host. Set TRUSTED_IP_HEADER to that header. The public actions allow 12 attempts per action per IP in ten minutes. Sign-in allows ten. Avoid logging private link paths at your proxy.
- Set RESEND_API_KEY and EMAIL_FROM with an approved sender. ADMIN_EMAIL defaults in the example to kristelleaqua25@gmail.com. Without a sender, database submissions still work and Digest reports email failures. Verify a quote and a booking arrive in the inbox before going live.
- Set the five R2 values in the example file. Use a public image origin without a trailing slash and credentials scoped to the product bucket. The editor accepts HTTPS image URLs without R2. Local demo images and hero art are included for preview.
- The Vercel schedule in `vercel.json` requests `GET /api/digest` at 03:30 UTC daily, corresponding to 09:00 IST. Supply `Authorization: Bearer <CRON_SECRET>` on a VPS scheduler and use an equivalent daily cron if hosting elsewhere. Use only one scheduler. The date-specific reminder log locks simultaneous sends and permits retry of a failed digest. Verify the host’s actual scheduling precision.
- Obtain the industrial price list, approved inner warranty and plan wording, final product data and official logo. Replace `public/kristelle-aqua-logo.svg`. The companion specification was unavailable. Confirm the quarterly and annual boundary examples with the owner.
- Check physical phones for tap targets, keyboards, calls and the WhatsApp app handoff. Walk through the flows with owner and staff. No online payment or automated customer messages are enabled.

## Verification

`npm test` runs the calendar and normalization tests. `npm run check` runs TypeScript.

The integration tests use the isolated local PostgreSQL schema named `qa`. They require the local setup above. To reproduce in PowerShell, use one terminal for the server and another terminal with the original .env for the tests. Build first, and leave live email and R2 variables unset.

```powershell
$env:DATABASE_URL=((Get-Content .env | Where-Object { $_ -like 'DATABASE_URL=*' }) -replace '^DATABASE_URL=','')+'?schema=qa'
npx.cmd prisma migrate deploy
npm.cmd run seed -- --demo
npm.cmd start -- -H 127.0.0.1 -p 3013
```

In the second terminal run `npm run test:contracts` and `npm run test:browser`. The first suite rolls back its test transactions. Browser tests use headless Edge on Windows, exercise mobile and desktop screens and leave synthetic records only in the QA schema. They intercept the WhatsApp handoff. Repeated runs within a short period are subject to login rate limits.
