# NOVAPREP deployment

## Local verification

Install Node.js 20 or newer, then run:

```bash
npm install
npm run validate
npm test
npm run lint
npm run build
npm run preview
```

## Vercel

1. Import the repository into Vercel.
2. Use the default Vite build settings: `npm run build`, output directory `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.
4. Apply the Supabase migration before enabling live data.
5. Verify the SPA rewrite in [`vercel.json`](../vercel.json).

## Netlify

The repository also includes [`netlify.toml`](../netlify.toml) with the Vite build command, `dist` publish directory and SPA fallback redirect.

## Environment checklist

- Never add `.env.local` or service-role keys to Git.
- Configure production Supabase redirect URLs.
- Use separate Supabase projects for development and production.
- Confirm RLS and administrator role behavior with real test accounts.
