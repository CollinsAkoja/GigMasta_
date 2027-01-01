---
name: testing-quality
description: Adds meaningful automated tests, linting and type safety to a project. Use when asked to add tests, improve code quality, stop regressions or clean up a codebase.
---

# Testing and quality
1. Find the flows where failure costs money or data: sign-in, payments, writes, permissions. Test those first.
2. Use the project's existing tools. If none, pick the ecosystem's common default and say why.
3. A few integration tests and one end-to-end smoke test beat many shallow unit tests.
4. For each bug fix, write the failing test first.
5. Turn on formatter, linter and strict types gradually. Keep mass reformatting in its own commit.
6. Never weaken or delete a test to get a pass. Report real failures.
