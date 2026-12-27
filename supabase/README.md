# Supabase setup

The initial normalized schema and security policies are in [`migrations/001_initial_schema.sql`](./migrations/001_initial_schema.sql).

Apply all migrations through the Supabase SQL editor or Supabase CLI. After applying them:

1. Configure the frontend with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. In Supabase Authentication settings, disable email confirmation. NOVAPREP uses a generated internal auth identity so users never enter or receive email.
3. Create the first administrator through a controlled SQL operation or server-side workflow; ordinary registration always creates `student` profiles.
4. Seed courses, questions, answer keys and examinations through the admin workflow.

The answer key is isolated in `question_answer_keys` and has administrator-only RLS. Students can read `questions` and `question_options` without receiving correct answers. Submission scoring is performed by `submit_exam_attempt`, a security-definer function that validates ownership, prevents duplicate submissions, calculates marks and writes the result.
