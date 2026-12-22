# Working across cloud sessions

Use English for artifacts and pt-BR for customer copy. The owner chooses scope and merge.
The originating conversation coordinates. Git carries durable decisions. The PR carries
revision-specific evidence. Never assume the other chat saw a message or a local file.

## Choose per task

One available model can plan, build, test and finish. Review is always optional.
Skip it, self-review, start a fresh session or invite another platform at any point.
No reviewer assignment, review file, second model, review status or additional approval
round is required. Work within the user's authorization. The steps below are tools you
can combine in any order. Keep QA evidence separate from review comments.

1. Discover. Read project constraints and existing tests. Ask only questions that affect
   scope, risk or acceptance. Record decisions, assumptions and rejected alternatives in prd.md.
2. Design. Describe contracts, failure paths, rollout, rollback and measurable criteria in
   techspec.md. Run status. If useful, request feedback on a specific revision.
   Record material findings with location, impact and remedy in the PR or review.md.
3. Plan. Create one JSON brief per task in tasks/<feature>/jobs. Link each criterion to a job
   and a QA case. Record agreed scope in handoff.md.
   For small fixes keep the same files short and include a failing regression case.
4. Execute. One writer per branch. For authorized parallel work assign one job per clean
   session with disjoint paths and separate branches from the same base. The coordinator
   integrates in dependency order, reruns checks and updates job state. Never share a mutable
   checkout across cloud sessions. Stop on unexpected scope overlap or changed contracts.
5. Verify. The writer or another available session runs the brief checks against the exact implementation SHA and records the outcome. Report actual commands, results, skips and sanitized evidence.
   Optionally inspect the integrated diff against the spec. QA exercises
   observable behavior, including failure states and accessibility where relevant. Record
   expected vs observed per AC in qa.md or the PR. Failed cases go back to the writer with
   reproduction steps and a regression test. Recheck the new SHA after any fix.
6. Transfer only when switching sessions. Update handoff.md with writer/session, base, decisions, completed and open work,
   blockers and next role. Commit and push. Run handoff and paste its output in the PR or
   next chat. Keep the HEAD SHA outside the commit it identifies. Incoming session verifies
   the pushed branch and runs check against that SHA before claiming it. A mismatch, dirty
   checkout or unpushed work blocks transfer. Release the previous writer explicitly.
7. Report what shipped, remaining risks and actual test results. Merge according to the
   user's instructions and project permissions. The CLI checks structure and revisions only.

Never publish secrets, private fixtures or customer records. No production operations by
default. Use stronger reasoning for ambiguous risks and reproducible scripts for routine
checks. Track follow-ups by issue link when a tracker is configured. No model version pinning.
