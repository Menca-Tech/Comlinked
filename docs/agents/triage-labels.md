# Triage labels

The `**Status:**` values a ticket in `.scratch/<slug>/issues/` may carry. `/implement-feature`
runs tickets marked `ready-for-agent` and writes `done` on the ones it finishes.

| Label in this repo | Canonical status  | Meaning                                            |
| ------------------ | ----------------- | -------------------------------------------------- |
| needs-triage       | `needs-triage`    | Not yet looked at                                  |
| needs-info         | `needs-info`      | Waiting on an answer from someone                  |
| ready-for-agent    | `ready-for-agent` | Fully specified; an agent may build it             |
| ready-for-human    | `ready-for-human` | A person must do it (a choice, a deploy, a secret) |
| done               | `done`            | Built and committed                                |
| wontfix            | `wontfix`         | Dropped                                            |
