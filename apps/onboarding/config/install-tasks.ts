/** What "Install" does, in order; each runs one server action (app/actions.ts). */
export const TASKS = [
  {
    id: "config",
    title: "Write the configuration",
    description: "docker-compose.yml and .env, with new secrets.",
  },
  {
    id: "services",
    title: "Start Vendra",
    description:
      "Pulls the images and starts the containers. The first time takes a few minutes.",
  },
  {
    id: "owner",
    title: "Create the owner account",
    description: "The account you sign in to the admin with.",
  },
] as const

export type TaskId = (typeof TASKS)[number]["id"]
