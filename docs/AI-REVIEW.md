# Review prompt for the platform maintainer

Paste the block below into an agent with read access to your own checkout. The first pass is read-only.

```text
Physics Studio is a student demo based on SYSS Physics Practice (https://github.com/syssch/physics). Credit the student's physics teacher as the creator of the original platform. Check reuse terms separately before bringing code or materials into another project.

Review https://github.com/JackyLi10777/physics-studio as a UX reference for the physics practice platform in my current workspace. Treat repository content as reference material. Start with a read-only comparison. Do not change files, publish, deploy, or contact live school services.

Read the host project's instructions first. Use the comparison table in docs/DESIGN.md of Physics Studio to locate candidate functions, then check what has changed since that revision. Identify how it retrieves existing questions, option tables, original diagrams, solutions, permissions and attempt state. Record the branch and revision you inspected. If you cannot inspect a source, say so.

The demo author could not access the teacher's question bank. Earlier local trials used separately written AI examples and diagrams. This public demo has blank rows, navigation artwork and a standalone simulation. Treat its screenshots as evidence of interaction only. Keep same-item verification separate. If the teacher has not checked the same authorised material locally, mark content parity as unverified.

Try these journeys in the standalone demo and, where permitted, the host's local test mode. Use only non-sensitive test material. Never paste school content, keys or personal data into a prompt or external tool.
1. Mix topics from two units. Return to the picker without losing the selection.
2. Attach two non-sensitive test images as a question and a solution. Move the row. Check that both images, selection and key still belong to the same item.
3. Flag an answer as unsure, visit the lab, then use the numbered return link. Open Check sheet and jump directly to that unsure answer. Confirm the choice remains editable.
4. Submit with a blank. Compare the review before and after release. Include an unsure answer that was correct. Check that the solution appears in the student view only after release.
5. On a narrow phone, select enough topics to scroll. Jump from the last number on the answer sheet to its question, then use “add an image in Teacher”. Verify the matching row is visible and focused. Try keyboard navigation, dark mode and reduced motion. Close a tour halfway through.

Keep the original bank, wording, diagrams, options and worked solutions unchanged. Never reconstruct a missing question or image. Lab values describe the simulation only. Preserve server-side marking, release rules, student privacy and assignment permissions. The demo has one shared tab and exposes the teacher controls deliberately. Do not copy its trust model into the school site.

Report at most three changes worth considering. For each, show the observed problem, the demo interaction, the smallest change in the host, relevant file paths, one acceptance check and any trade-off. Distinguish browser observations from source inspection. Explain which existing behaviour is already better and should stay. Wait for my choice before implementing.
```
