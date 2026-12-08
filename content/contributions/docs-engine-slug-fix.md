Fixed an edge case in `example-org/docs-engine` where Markdown headings containing punctuation produced inconsistent anchor slugs.

### Summary
- Normalized punctuation stripping before dash collapsing.
- Added regression unit tests covering quotes, colons, and parentheses.
