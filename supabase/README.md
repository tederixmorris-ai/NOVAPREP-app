# Supabase setup

The initial normalized schema and security policies are in [`migrations/001_initial_schema.sql`](./migrations/001_initial_schema.sql).

Apply all migrations through the Supabase SQL editor or Supabase CLI. After applying them:

1. Configure the frontend with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. In Supabase Authentication settings, disable email confirmation. NOVAPREP uses a generated internal auth identity so users never enter or receive email.
3. Apply `006_tederix_admin.sql` to make the `tederix` username the only administrator profile. Ordinary registration creates `student` profiles, and the database guard prevents other usernames from receiving the `admin` role.
4. Apply `007_harden_exam_attempts.sql` to enforce published/available examinations, one active attempt per student/exam, and server-derived elapsed time.
5. Seed courses, questions, answer keys and examinations through the admin workflow.

## Automatic production migrations

The `Deploy Supabase migrations` GitHub Actions workflow automatically applies new files in `supabase/migrations` when they are pushed to `main`. Configure these GitHub repository values once:

- Secret: `SUPABASE_ACCESS_TOKEN` — a Supabase personal access token.
- Secret: `SUPABASE_DB_PASSWORD` — the production database password.

The frontend continues to deploy automatically through the repository's Vercel integration.

## AI question explanations

The admin question editor's **Explain with AI** action calls the `question-assistant`
Edge Function. The OpenAI key must remain a Supabase secret and must never be added to
frontend environment variables:

```bash
supabase functions deploy question-assistant
supabase secrets set OPENAI_API_KEY=your-key OPENAI_MODEL=gpt-4o-mini
```

The function verifies the signed-in user's `admin` profile before calling OpenAI. If the
function or secret is not configured, administrators can still create, upload and save
questions as drafts; only AI-generated explanations will be unavailable.

The answer key is isolated in `question_answer_keys` and has administrator-only RLS. Students can read `questions` and `question_options` without receiving correct answers. Submission scoring is performed by `submit_exam_attempt`, a security-definer function that validates ownership, prevents duplicate submissions, calculates marks and writes the result.
