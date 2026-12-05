---
title: "Kilo, OpenCode and Codex: one brief, three outcomes"
summary: "We gave three AI coding CLIs the same short Cloudflare Workers writing task. Two retained all three facts; one never produced a draft in this run."
date: "2026-12-05"
brief: "Write a social post of no more than 280 characters from the same three supplied facts about Cloudflare Workers."
tools:
  - id: kilo
    result: "3 of 3 facts"
    note: "Completed the draft. The closing line was generic."
  - id: opencode
    result: "No draft"
    note: "The free model hit its usage limit in this run. There was no output to score."
  - id: codex
    result: "3 of 3 facts"
    note: "Completed after reconnecting. Its opening line was our editorial pick."
---

## What we would try first

Start with Kilo if the task is a short factual draft and you want to minimize model spend. In this run it retained all three facts. If the hook matters more, the Codex draft gave us a stronger opening, though the reconnects were an operational cost. OpenCode is unscored here: the free-model limit blocked this attempt, which tells us about availability in this run, not output quality.

## How to read the result

Fact retention is a count, not a quality score. Judgments about the hook and closing line are editorial. This is a single small writing trial, not a coding benchmark, a speed test, or a ranking of the underlying models. The tools did not necessarily use equivalent models or account tiers. We did not measure total cost or establish a reliable latency baseline. Exact build identifiers and full transcripts are not included, so this is a field note rather than a reproducible benchmark.
