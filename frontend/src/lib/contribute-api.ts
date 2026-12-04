import { apiFetch } from "./api-client";

export type ContributeKind = "BLOG" | "QUESTION" | "SOLUTION" | "FEEDBACK";

export function sendContribution(input: {
  kind: ContributeKind;
  title: string;
  message: string;
  canPublish: boolean;
  displayName?: string;
}): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/contribute", { method: "POST", body: JSON.stringify(input) });
}