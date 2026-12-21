/** The steps of moving the shop to another database (the stepper is 1-indexed). */
export const MOVE_STEPS = [
  {
    step: 1,
    title: "Connect",
    description: "Check the new database",
    intro: "Paste the new database's URL and check that it can take a copy.",
  },
  {
    step: 2,
    title: "Copy",
    description: "Stream the shop into it",
    intro:
      "The copy runs in the background from a snapshot, a batch at a time; Vendra keeps running.",
  },
  {
    step: 3,
    title: "Switch",
    description: "Point Vendra at it",
    intro:
      "The copy is checked and ready. Switching restarts Vendra on it, which takes about a minute.",
  },
] as const

/** Run on the server: on an installed Vendra it opens the Change settings page. */
export const INSTALL_COMMAND =
  "curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/install.sh | sh"
