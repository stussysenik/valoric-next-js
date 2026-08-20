# Rename KernelTemplate to PipelineTemplate

"Kernel" was confusing — it's an OS concept, not a compiler concept. CONTEXT.md already said Pipeline and Kernel are "the same thing" but the code used "Kernel". Renamed to `PipelineTemplate` with `status` field encoding the state machine: `draft → published → deprecated`. The old `free: boolean` was replaced with a `pricing` discriminated union: `{ kind: "free" } | { kind: "paid"; priceCents: number }`.
