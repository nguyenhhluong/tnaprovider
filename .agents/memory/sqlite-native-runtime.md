---
name: Native SQLite runtime mismatch
description: An environment-specific mismatch between better-sqlite3 prebuilt binaries and workspace glibc.
---

In this workspace, a better-sqlite3 native binary can require a newer GLIBC than the runtime provides. A successful npm rebuild alone may not replace the incompatible binary.

**Why:** Database-backed QA failed to load the native module because it required GLIBC_2.44 while this workspace provides GLIBC 2.40, and rebuild commands reported success without resolving that mismatch.

**How to apply:** When database tests fail during better-sqlite3 module loading, inspect the binary's linked GLIBC requirements instead of assuming the application or test logic is broken.
