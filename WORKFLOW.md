# Working across cloud sessions

Use English for artifacts and pt-BR for customer copy. The owner chooses scope and merge.
The originating conversation coordinates. Git carries durable decisions. The PR carries
revision-specific evidence. Never assume the other chat saw a message or a local file.

1. Discover. Read project constraints and existing tests. Ask only questions that affect
   scope, risk or acceptance. Record decisions, assumptions and rejected alternatives in prd.md.
2. Design. Describe contracts, failure paths, rollout, rollback and measurable criteria in
   techspec.md. Run status. Push the branch and request a spec review from the other platform.
   The reviewer challenges assumptions and reports severity, location, impact and remedy in
   review.md or the PR. Resolve findings and obtain owner approval before product implementation.
3. Plan. Create one JSON brief per task in tasks/<feature>/jobs. Link each criterion to a job
   and a QA case. Review the waves with the owner. Record scope approval once in handoff.md.
   For small fixes keep the same files short and include a failing regression case.
4. Execute. One writer per branch. For authorized parallel work assign one job per clean
   session with disjoint paths and separate branches from the same base. The coordinator
   integrates in dependency order, reruns checks and updates job state. Never share a mutable
   checkout across cloud sessions. Stop on unexpected scope overlap or changed contracts.
5. Verify. A clean session runs the brief checks against the exact implementation SHA with
   read-only source access. Report actual commands, results, skips and sanitized evidence.
   The opposite platform reviews the integrated diff against the spec. QA separately exercises
   observable behavior, including failure states and accessibility where relevant. Record
   expected vs observed per AC in qa.md or the PR. Failed cases go back to the writer with
   reproduction steps and a regression test. Recheck the new SHA after any fix.
6. Transfer. Update handoff.md with writer/session, base, decisions, completed and open work,
   blockers and next role. Commit and push. Run handoff and paste its output in the PR or
   next chat. Keep the HEAD SHA outside the commit it identifies. Incoming session verifies
   the pushed branch and runs check against that SHA before claiming it. A mismatch, dirty
   checkout or unpushed work blocks transfer. Release the previous writer explicitly.
7. Merge only with owner consent, both reviews resolved, verification and QA passed on the
   final revision and CI green. Attach final evidence to the PR to avoid changing HEAD.
   The CLI validates structure and revision, not identities, behavior or human approval.

Never publish secrets, private fixtures or customer records. No production operations by
default. Use stronger reasoning for ambiguous risks and reproducible scripts for routine
checks. Track follow-ups by issue link when a tracker is configured. No model version pinning.
