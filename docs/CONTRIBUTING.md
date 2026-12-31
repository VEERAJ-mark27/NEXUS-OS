# Contributing

## Current status

The project-specific contribution process and coding standards have not yet
been established. The guidance below is interim and does not imply a
maintainer-approved release or review policy.

## Proposing a change

1. Check existing documentation and repository history before making changes.
2. Keep changes focused and preserve existing behavior.
3. Update documentation when changing confirmed functionality, setup, or
   configuration.
4. Run relevant checks. At present, no application tests, build, or lint
   commands are configured.
5. Submit the change for maintainer review using the repository's hosting
   platform.

## Coding and documentation

- Follow the style and conventions of the affected files.
- Do not document planned or hypothetical behavior as implemented.
- Clearly mark unresolved decisions as pending or unknown.
- Avoid adding dependencies or project-specific scaffolding without an agreed
  implementation direction.

## Security and sensitive data

- Never commit credentials, API keys, or personal environment files.
- Keep secrets out of issues, logs, examples, and documentation.
- Use `.env.example` only for placeholder variable names and non-sensitive
  example values, if such configuration is introduced later.

## License and contributions

No project license or contribution agreement is currently present. The terms
under which contributions may be used are therefore not confirmed. Maintainers
should decide and document an appropriate license and contribution policy
before accepting contributions under specific terms.
