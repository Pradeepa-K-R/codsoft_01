# Job Portal

## Live website

[Open the deployed website](https://codsoft-01.vercel.app)

Frontend homepage is live. Database connectivity was verified on December 31, 2026 (HTTP 200). [Check backend readiness](https://codsoft-01.vercel.app/api/health).


React client + Express API + MongoDB. This is a learning/demo app, not a production-ready recruitment service.

## Setup

Install client and server dependencies separately. Start the API from `server` with `node index.js`, and run `npm run dev` in `client`. Set hosting environment variables `MONGODB_URI`, `EMAIL_USER`, `EMAIL_PASS` and optionally `CORS_ORIGIN` (comma-separated allowed origins). Rotate previously committed credentials before deploying. Email is optional. Real user passwords and resumes should not be used until authentication, access control and storage are hardened.

## Deployment status

The Vercel deployment and database readiness probe are verified. Full end-to-end workflows have not been tested; previously exposed credentials still need rotation. Use synthetic demo data only.
