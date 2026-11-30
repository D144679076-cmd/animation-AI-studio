# video-creator

Automation bot: crawl source videos (Douyin and others) or take user-uploaded raw footage, edit/generate with AI (translate, dub, subtitle, re-edit, AI generation), then auto-upload to YouTube, TikTok, Facebook.

Status: research phase. Market/competitor report goes in `docs/`. Final architecture and stack are decided after that report. Rust is the default language for core code unless the report or an ADR says otherwise.

## 1. Working approach

- Claude does the work directly in the main session: research, analysis, code, docs. Do not delegate to subagents. (User decision 2026-11-07: subagent delegation was not effective.) Use a subagent only when the user explicitly asks for one.
- Make every decision that is hard to reverse (dependencies, data model, public API, platform-policy risk). Record it in `docs/adr/NNNN-title.md`.
- Verify before calling anything done: run the quality gates, read the produced output, spot-check cited sources.
- Raw research notes go in the session scratchpad, not the repo. Only distilled, verified deliverables go in `docs/`.

### Video work: read the studio skills first (every session)
- Any task that makes or changes a video (topic research, script, assets, storyboard, voice, build, QA, release, a Short or a long documentary, a series) starts by loading the `studio` skill, then the skill for the stage at hand. Do this at the start of the session, before answering from memory or editing project files. Skipping it is a rule violation, not a shortcut.
- How to load: call the `studio` skill via the Skill tool. If it is not in the skill list, read `studio/skills/studio-suite/studio/SKILL.md` directly, then the stage skill named in its table (`studio-script`, `studio-assets`, `studio-storyboard`, `studio-voice`, `studio-build`, `studio-qa`, `studio-release`, plus `studio-short-9x16` or `studio-long-documentary` for the format). Read only the stage you are on, but read it fully.
- Then read the project's `studio/projects/<id>/STATUS.json` and say which stage and gate it is at before doing work. Gates are approved only when the user says so in chat.
- Source of truth is `studio/skills/studio-suite/`. `studio/.claude/skills/` is generated: edit the source, then run `npm run skills:sync` (in `studio/`); `npm run skills:check` must pass. If the installed copy is missing, run `npm install` or `npm run skills:sync` first.
- After changing any skill, rebuild the Claude.ai package with `npm run skills:unified` (output `dist/claude-skills/video-studio.zip`).
- If a skill and this file disagree, the user's latest instruction wins; then the skill for video work, then this file for code and repo rules.

### Research and analysis standards
1. **Audit sources.** Every number needs a URL and date. Drop or flag unsourced, stale (pre-2025 unless historical), vendor-marketing-only, or single-source claims. Open the key sources yourself when a claim carries a decision.
2. **Cross-check.** Compare sources against each other. Resolve contradictions (pricing, quotas, stats) and say which side wins and why.
3. **Find gaps and bias.** Note what was not searched, thin areas, survivorship bias (loud Reddit complaints, seller-written Vietnamese blogs), and who benefits from each source.
4. **Synthesize.** Turn facts into insight: segments, unmet needs, competitor weak spots, unit economics, feasibility limits, risk ranking. Facts alone are not analysis.
5. **Recommend.** Give a position with reasoning: what to build first, for whom, what to skip, and what would change the call. Mark confidence (high/medium/low) per conclusion. No survey of options without a pick.
6. **Review the deliverable.** Read the final output against the audited data. Fix mismatches before telling the user it is done.

## 2. Rust conventions

### Toolchain and layout
- Rust stable, edition 2024. Pin with `rust-toolchain.toml`. Set `rust-version` (MSRV) in `Cargo.toml`.
- Cargo workspace once there is more than one crate. Suggested split: `core` (domain types, pipeline traits), `crawler`, `media` (ffmpeg wrapper), `ai` (ASR/translate/TTS/gen clients), `publisher` (YouTube/TikTok/Facebook), `store` (DB, queue), `app` (CLI/server). Keep crates small and acyclic.
- Dependency versions in `[workspace.dependencies]`. Add a dependency only with a stated reason. Prefer well-maintained crates; check license (`cargo deny`).

### Quality gates (must pass before work is called done)
```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace
cargo deny check        # licenses, advisories, bans (once configured)
```
Do not silence a clippy lint without a one-line `#[allow(...)]` justification.

### Code style
- Errors: `thiserror` in library crates (typed enums), `anyhow` only in binaries/`main`. Add context at boundaries.
- No `unwrap()` / `expect()` / `panic!` in non-test code. Use `?`. `expect` only for proven invariants, with the invariant in the message.
- No `unsafe` unless unavoidable. Each block gets a `// SAFETY:` comment.
- Async: `tokio`. Never block the runtime; wrap blocking work in `spawn_blocking`. Put timeouts and cancellation on every network call and child process.
- Logging: `tracing` with structured fields. Never log tokens, cookies, API keys, or full user URLs with credentials.
- Serialization: `serde`. Config via typed struct loaded from TOML + env overrides. Fail fast on bad config.
- Types over strings: newtypes for IDs (`JobId`, `AccountId`, `VideoId`), enums for platforms and job states. Make illegal states unrepresentable.
- Public items get `///` docs. Modules stay under ~500 lines; split by responsibility.
- Prefer borrowing over cloning; avoid needless `Arc<Mutex<_>>` — use channels or owned state per task.
- External programs (`ffmpeg`, `yt-dlp`, ML sidecars): wrap in one typed module that builds args safely (no shell string interpolation), captures stderr, enforces timeouts, and is mockable in tests.

### Tests
- Unit tests inline (`#[cfg(test)]`). Integration tests in `tests/`. Test fixtures in `tests/fixtures/` (small files only, never real third-party videos).
- Network and platform APIs behind traits so tests use fakes. No test may hit Douyin/YouTube/TikTok/Facebook live.
- Every bug fix lands with a regression test.

## 3. Project-specific guardrails

- **Pipeline design:** each stage (fetch → analyze → transform → render → publish) is a typed, idempotent step with persisted state, so a crashed job resumes without redoing or double-posting.
- **Credentials:** OAuth tokens, cookies, and API keys live in env vars or the OS keyring / encrypted store. Never commit them. `.env` is gitignored; provide `.env.example`.
- **Platform compliance:** use official upload APIs where they exist (YouTube Data API, TikTok Content Posting API, Meta Graph API). Respect quotas and rate limits with explicit budgeting and backoff. Browser automation is a fallback and needs an ADR with the ban risk noted.
- **Content risk:** the tool must make it easy to add originality (transformation, commentary, own footage) and must carry source attribution/rights metadata per asset. Add AI-content disclosure flags where platforms require them. Legal risk of re-uploading third-party content is an open product question; see the research report before designing crawl-to-publish defaults.
- **Crawling:** polite rates, caching, no bypass of auth walls for private content, isolated in the `crawler` crate so it can be swapped or removed.
- **Cost awareness:** record per-job cost (API calls, GPU seconds). Cheap models by default; expensive generation behind explicit flags.

## 4. Git and docs

- Branch off `main`; no direct commits to `main` once the repo exists. Do not commit or push unless the user asks.
- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`.
- `.gitignore`: `target/`, `.env`, `*.mp4` and other media, `/data/`, `/tmp/`.
- Docs live in `docs/`. Reports are standalone HTML. Decisions go in `docs/adr/`.

## 5. Coding best practices (every contributor, human or agent)

### Before writing code
- Read the surrounding code and this file first. Match existing patterns, naming and structure. Do not invent a new style.
- Restate the task in one line. If the spec is ambiguous or needs a design choice, stop and ask the user. Do not guess.
- Check whether the code already exists (search the repo, check the standard library and current dependencies) before writing or adding anything.
- Keep scope tight: do exactly what the brief says. No drive-by refactors, no unrequested features, no speculative abstractions. Note unrelated problems in the report instead of fixing them.

### Design
- Simplest thing that works. Add an abstraction only when there are two or more real users, not for a hypothetical future.
- One responsibility per function, module and crate. Keep functions short, with a clear name and few arguments. Pass a struct when arguments grow.
- Make side effects explicit. Keep pure logic separate from I/O (network, disk, processes) so the logic is testable without mocks.
- Validate at the boundary (user input, files, API responses, config) and trust typed data inside. Treat every external response as untrusted and possibly malformed.
- Design for failure: network calls fail, APIs rate-limit, files are corrupt, processes hang. Define retry, backoff, timeout and the final failure state for each.
- Resource hygiene: clean up temp files and child processes on every exit path. Stream large video files; never load a whole video into memory.
- Deterministic output where possible (same input gives the same result), so jobs can be retried and compared.

### Readability
- Names say what a thing is or does. No abbreviations beyond well-known ones.
- Comments explain why, not what. Remove commented-out code. Every TODO has an owner or an issue and a reason.
- No magic numbers or strings: use named constants or config.
- Delete dead code. Do not leave unused functions, flags or dependencies behind.

### Security
- Never hard-code or log secrets. Never commit `.env`, tokens, cookies or downloaded private data.
- No shell string building. Pass arguments as a list. Sanitize file names and paths from outside (block `..` traversal, restrict to the working dir).
- Check URL schemes and hosts before fetching (block `file://` and internal addresses) to prevent SSRF.
- Least privilege for OAuth scopes and file permissions. Request only what the feature needs.
- Add a new dependency only when needed. Check maintenance, license and known advisories first (`cargo audit` / `cargo deny`).
- Uploaded or downloaded media is untrusted input. Probe it with `ffprobe` (size, duration, codec limits) before heavy processing.

### Testing and verification
- Write tests with the code, not after. Cover the happy path, edge cases (empty, huge, malformed, non-UTF-8, zero-length video) and failure paths.
- Tests are deterministic, fast, independent and offline. No sleeping on real time, no real network, no shared global state.
- Run the full quality gates (section 2) yourself before reporting done. Do not claim "done" from reading the code.
- Test the real behavior at least once: run the binary or pipeline stage on a small fixture and look at the output.
- If something could not be run or verified, say so plainly in the report. Never imply success.

### Performance
- Measure before optimizing. Prefer a clear algorithm first, then profile the real bottleneck (usually ffmpeg, GPU or network, not Rust code).
- Bound concurrency (worker pools, semaphores) so one batch cannot exhaust CPU, GPU, disk or API quota.
- Cache expensive and repeatable results (downloads, transcripts, translations) keyed by content hash.

### Reporting back
- Final report states: what changed (file paths), how it was verified (commands and results), what was not done, and open risks or questions.
- Quote the shortest decisive error line when something fails, not the whole log.
- Keep diffs small and reviewable. Split large changes into steps that each build and pass tests.

### Review checklist (run on every change before calling it done)
- [ ] Does it do what was asked, and nothing more?
- [ ] Quality gates pass (fmt, clippy, tests)?
- [ ] No `unwrap`, secrets, shell strings, or unbounded memory/concurrency?
- [ ] Failure paths handled, with timeouts and cleanup?
- [ ] Tests cover new behavior and edge cases?
- [ ] No new dependency without a reason, license and advisory check?
- [ ] Public API documented; naming matches the codebase?

## 6. Open decisions (resolve after the research report)

- Language split: pure Rust vs Rust core + Python sidecar for ML (Whisper/FunASR, inpainting, TTS).
- Product shape: desktop app vs hosted SaaS vs hybrid.
- First market (Vietnam vs global) and first publish target.
- Own AI models vs third-party APIs, per stage.
