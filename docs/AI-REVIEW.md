# Review a change with an AI agent

[Run the demo](TRY-LOCALLY.md) first. Use this prompt if you want to investigate one idea for your own project.

```text
Act as my engineering reviewer. Compare the Physics Studio trial in https://github.com/JackyLi10777/physics-studio with the pinned DSE Practice (syssch/physics) revision named in tools/base.mjs. Keep this review read-only.

Pick one change worth adopting in my current project. Unless I name a different workflow, start on Classes. Use Compare home to see the pinned teacher dashboard with the same sample class. Then return to Studio, switch assignments and check who still needs to submit. Read docs/DESIGN.md and trace the relevant UI, state, data reads and server checks. If a local trial is available, use only its synthetic data. Use separate student and teacher tabs on the same local origin. Do not connect to a school backend or access school data.

Show me the original behaviour, the trial behaviour and the smallest useful change. Point to exact functions and files in both projects. Identify any differences between the pinned revision and my current code before proposing edits. Keep my question text, diagrams, answer keys, scoring and release policy intact. Check keyboard use, narrow screens and the case where a student returns after a teacher changes an assignment.

Report observed outcomes separately from assumptions. Include any server or permission changes the idea depends on, and one short way to verify it. Stop at the recommendation. Do not edit, commit, deploy or send anything.
```
