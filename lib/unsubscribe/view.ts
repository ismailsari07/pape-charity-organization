// What the page /abonelik/cik shows in each state. Plain data (no functions),
// because the strings cross to the browser as props.

import type { Outcome } from "./unsubscribe.ts";

export type OptOutStrings = {
  metaTitle: string;
  confirmTitle: string;
  confirmText: string;
  button: string;
  pending: string;
  retry: string;
  doneTitle: string;
  /** "{email}" is replaced by the masked address the database returns. */
  doneText: string;
  doneNote: string;
  invalidTitle: string;
  invalidText: string;
  rateTitle: string;
  rateText: string;
  errorTitle: string;
  errorText: string;
  help: string;
};

/** Before the button is pressed ("confirm"), or what pressing it gave. */
export type PageState = { kind: "confirm" } | Outcome;

export type View = {
  tone: "ask" | "done" | "problem";
  title: string;
  lines: string[];
  /** The button's label when the page offers one (confirm, or try again). */
  button: string | null;
};

export function viewFor(state: PageState, s: OptOutStrings): View {
  switch (state.kind) {
    case "confirm":
      return { tone: "ask", title: s.confirmTitle, lines: [s.confirmText], button: s.button };
    case "done":
      return { tone: "done", title: s.doneTitle, lines: [s.doneText.replace("{email}", state.email), s.doneNote], button: null };
    case "invalid":
      return { tone: "problem", title: s.invalidTitle, lines: [s.invalidText], button: null };
    case "rate_limited":
      return { tone: "problem", title: s.rateTitle, lines: [s.rateText], button: s.retry };
    case "error":
      return { tone: "problem", title: s.errorTitle, lines: [s.errorText], button: s.retry };
  }
}

/** The page's first state: a token that can't be valid needs no button. */
export function initialState(token: string | null): PageState {
  return token ? { kind: "confirm" } : { kind: "invalid" };
}
