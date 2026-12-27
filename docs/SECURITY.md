# NOVAPREP security notes

## Current safeguards

- Supabase keys are loaded through Vite environment variables.
- Service-role keys are not used in the frontend.
- Student and administrator routes are separated in the UI.
- The SQL migration enables RLS on every application table.
- Ordinary registration creates `student` profiles only.
- Role changes are blocked by a database trigger unless the caller is an administrator.
- Correct answer keys are isolated from student-readable question options.
- Examination submission is designed to run through the `submit_exam_attempt` security-definer function.
- The frontend demo engine is explicitly marked as local demonstration behavior.

## Before production

1. Apply and review [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql).
2. Create the first administrator through a controlled server-side or SQL workflow.
3. Add tests for every RLS policy using separate student and admin accounts.
4. Remove or gate demo records before launch.
5. Add rate limits, audit logs and abuse monitoring for authentication and examination submission.
6. Verify email confirmation, password reset redirect URLs and allowed origins in Supabase.
7. Confirm that score calculation is performed only by the server-side RPC in production.
