# Development

## Current toolchain

The repository currently has no application source code, dependency manifest,
build system, test runner, or linter configuration. Its implementation
language and toolchain are unknown.

## Getting started

Clone the repository as described in [Installation](INSTALLATION.md). There
are no dependencies to install.

## Useful commands

Inspect the working tree and tracked files:

```sh
git status --short
git ls-files
```

View recent changes:

```sh
git log -5 --oneline
```

There are no repository-defined build, run, test, or lint commands yet. Do not
interpret the absence of configured tests as validation of future application
code.

## Development workflow

For documentation-only changes, check that the referenced paths exist and that
the statements remain consistent with the repository. When implementation is
introduced, maintainers should establish and document the supported runtime,
dependency installation, formatting, build, test, and lint workflows.

## Configuration and secrets

No application environment variables are currently defined. Keep local secrets
out of version control; `.gitignore` excludes `.env` files.
