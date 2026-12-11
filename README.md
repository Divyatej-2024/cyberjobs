# Cyber Security Jobs Finder (UK)

This project fetches live Cyber Security jobs using the **Adzuna API**.

## How to use
1. Open `index.html` in a browser.
2. Type a keyword (e.g., "SOC Analyst", "Penetration Tester").
3. See live job results.

## Tech stack
- HTML
- CSS
- JavaScript
- Adzuna Jobs API

## Deployment
Host it with **GitHub Pages**:
1. Push to a repo
2. Enable Pages in repo settings
3. Access your site at `https://<username>.github.io/cyber-jobs-finder/`

## V2 server setup

Use a Node.js 20+ host supporting Vercel-style API functions. Set ADZUNA_APP_ID and ADZUNA_APP_KEY as server-only environment variables using newly rotated credentials. Never commit values. Static GitHub Pages alone cannot serve /api/jobs. Configure host-level rate limits before public deployment. Live integration has not been tested.
