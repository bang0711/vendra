/** The wizard's steps, in order (the stepper is 1-indexed). */
export const STEPS = [
  { step: 1, title: "Addresses", description: "Where people open the shop" },
  { step: 2, title: "Database", description: "Where the shop's data lives" },
  { step: 3, title: "Storage", description: "Where uploaded files go" },
  { step: 4, title: "Email", description: "Sign-in codes and links" },
  { step: 5, title: "Owner", description: "Your admin account" },
  { step: 6, title: "Install", description: "Review, then start" },
] as const
