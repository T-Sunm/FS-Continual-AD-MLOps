# Agent Instructions

## Reading

- Read-only operations are allowed by default, including reading files, listing directories, searching source code, and inspecting Git status, diffs, and history.
- Use non-mutating commands and tools freely for inspection and analysis.

## Editing

- Do not create, modify, delete, rename, or move files unless explicitly requested by the user.
- When editing is authorized, limit changes to the requested scope.

## Execution

- Do not run application code, scripts, tests, builds, training jobs, or services unless explicitly requested by the user.
- Do not install dependencies, modify the environment, or perform other state-changing operations without explicit permission.
- Editing permission does not imply execution permission.