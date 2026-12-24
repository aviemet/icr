# ICR

The files in `.cursor/` are the single source of truth for project guidelines. Edit them there.

## Always apply

A SessionStart hook (`.claude/hooks/sync-cursor-rules.sh`) mirrors `.cursor/icr.mdx` and every `alwaysApply: true` rule into `.claude/rules/cursor/`, where Claude Code loads them. That folder is generated and gitignored.

If those rules are missing from your context, read `.cursor/icr.mdx` and the `alwaysApply: true` files in `.cursor/rules/` before starting work.

## Read before touching matching files

| Files | Read first |
|-------|------------|
| `*.rb` | `.cursor/rules/rails.mdc` |
| `*_spec.rb`, `spec/**/*.rb` | `.cursor/rules/rspec.mdc` |
| `*.ts`, `*.tsx` | `.cursor/rules/typescript.mdc` |
| `*.tsx`, `*.css.ts` | `.cursor/rules/styles.mdc` |
| Forms, FormBands, settings inputs | `.cursor/rules/form-layout.mdc` |
| `app/frontend/tests/**` | `.cursor/rules/vitest.mdc` |
| `*.yml` locale files | `.cursor/rules/locale.mdc` |

For roadmap, phase, or backlog work, read `.cursor/rules/project-goals.mdc` and `.cursor/project-goals.mdx`.

The UI stack is Inertia, React, Mantine, and Linaria. Where `rails.mdc` mentions Hotwire or Tailwind, follow `styles.mdc`.
