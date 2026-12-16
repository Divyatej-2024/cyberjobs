# Cyber Security Jobs Finder (UK)

This project fetches live Cyber Security jobs using the **Adzuna API**.

## How to use
1. Start the application on a Node.js host with `/api/jobs` support and configured server credentials.
2. Type a keyword (e.g., "SOC Analyst", "Penetration Tester").
3. See live job results.

## Tech stack
- HTML
- CSS
- JavaScript
- Adzuna Jobs API

## Deployment
Static hosting alone cannot provide live searches.

## V2 server setup

Use a Node.js 20+ host supporting Vercel-style API functions. Set ADZUNA_APP_ID and ADZUNA_APP_KEY as server-only environment variables using newly rotated credentials. Never commit values. Static GitHub Pages alone cannot serve /api/jobs. Configure host-level rate limits before public deployment. Live integration has not been tested.


For local testing, use Node 20+ and run `node server.js` (loopback only, default port 3000). The server returns HTTP 503 without configured credentials; automated tests never call Adzuna. Run `node --test tests/*.test.js`. A per-process budget of 20 upstream requests per minute and three concurrent requests protects local usage; distributed/serverless hosting still needs an account-wide shared quota/rate limit to prevent abuse across instances. Keep the live integration disabled until rotated credentials and host-level controls have been verified.
