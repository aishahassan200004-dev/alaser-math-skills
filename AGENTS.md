<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

<!-- LOVABLE:BEGIN:project-rules -->
## Project rules

- Teacher identity: sign-in uses the teacher's display name + password; the name maps to a deterministic synthetic email (`<slug>@app.local`, e.g. «سارة» → sara@app.local) for Supabase Auth. No signup flow, no profiles table — the teacher account is created via the admin API.
- Student works permissions: anyone (guest students) may add and view works; only a signed-in user with the `teacher` role (public.user_roles, checked server-side by has_teacher_role in RLS) may update, delete, or set the `feedback` correction column. The UI hides teacher controls via useTeacher, but RLS is the real enforcement.
- Teacher display name default lives in src/components/site/TeacherBadge.tsx (DEFAULT_TEACHER_NAME = «سارة»).
<!-- LOVABLE:END:project-rules -->
