# Vendra developer docs

How Vendra is built and why, for anyone changing it. The [root README](../README.md) is for people
who install and run Vendra; these docs are for people who work on the code.

| Doc                                | Covers                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------- |
| [architecture.md](architecture.md) | The apps and packages, how they talk, local development, the Docker image |
| [backend.md](backend.md)           | The API: its folders, auth, settings, migrations, background jobs         |
| [admin.md](admin.md)               | The admin app: its pages, folders and UI conventions                      |
| [installer.md](installer.md)       | The install wizard and its "Change settings" mode                         |
| [decisions.md](decisions.md)       | Choices that shape the code, and why they were made                       |

Start with architecture.md, then read the doc for the part you're changing.

## Keeping these docs current

These docs describe the code as it is now. A change that makes any of them wrong updates them in
the same commit:

- A new or renamed app, package, service, page, script, environment variable or table.
- A changed command, port, workflow or file layout.
- A new or reversed decision: add it to decisions.md with its reason, or edit the entry.
- A new area with no doc yet: add a doc and a row to the table above.

Write what is true now, not a history of changes (git has that). Keep each doc short enough to
read in a few minutes; link to the code for details instead of copying it.
