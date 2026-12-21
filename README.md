# AI output checks

Deterministic checks for LLM answers: grounding against supplied facts, output format, and overconfidence language. No API key needed, so the suite runs anywhere.

## Run
    npm ci
    npm test

## Why it matters
AI features need checks that do not depend on the model being right. These checks catch invented numbers and names, broken output formats, and overconfident wording before a release.

## Limits
Rule-based checks miss paraphrased hallucinations. Pair them with human review or a model-graded eval for production use.
