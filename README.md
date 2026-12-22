# SDD Kit

A portable feature workflow for Claude Code and Codex. Start with [the shared rules](WORKFLOW.md).
Requires Git and Node 22+ in each checkout. No package install, API keys or background agent.
Use this repository as a starting point or copy sdd/, WORKFLOW.md and the two agent entry
files into a project, merging existing instructions and CI by hand.

~~~sh
node sdd/cli.mjs new checkout
node sdd/cli.mjs status
node sdd/cli.mjs plan checkout
node --test sdd/cli.test.mjs
# After committing and pushing the feature branch
node sdd/cli.mjs handoff checkout
node sdd/cli.mjs check checkout <full-sha-from-handoff>
~~~

Edit the generated prd, techspec, review, qa and handoff files. Replace TODOs before review.
In jobs/T1.json give each task an objective, writer, paths (literal files or directories),
depends, criteria, checks and state (todo, active, blocked or done). IDs match filenames.
Use AC-1, AC-2 etc. in all three of PRD, spec and QA. Plan emits dependency waves, separating
overlapping paths. Status lists pending work. Structural checks allow drafts, never count
them as approval. Run commands from the repository root. Review proposed commands before use.

### Two chats, one revision

- Claude → Codex. “Review the spec for checkout at the attached handoff SHA. Read WORKFLOW.md.
  Report missing invariants and test gaps. Do not change source.”
- Codex → Claude. “Review the diff from the agreed base through this handoff SHA. Cite file,
  line and failing scenario for each finding. Leave QA to a separate session.”
- QA. “Verify the same SHA from a fresh checkout. Exercise qa.md and report failures and skips.”

The CLI prints context for manual transfer. It never invokes a paid model, pushes or merges.
Configure repository access independently in each cloud service. Optional CI command is
node --test sdd/cli.test.mjs followed by node sdd/cli.mjs status.

### Agent shortcuts

Use sdd-plan, sdd-build, sdd-qa, sdd-review or sdd-handoff in either agent.
One model can complete all work. Review and handoff are optional, in any order.
The CLI works even when review.md is absent.
