# Running on Replit

The Replit preview runs the Vite development server for the marketing frontend only.
It does not start or deploy the Express API server.

Run with:

```bash
npm run dev
```

Vite listens on `0.0.0.0:5000` for the Replit preview. The existing Express backend,
database, and email services are not part of this preview setup.
