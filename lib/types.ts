export interface Message {
  id: string;
  role: "user" | "past" | "future";
  content: string;
  timestamp: number;
}

export type ActiveMode =
  | "chat"
  | "debate"
  | "agents"
  | "decisions"
  | "terminal"
  | "embedding";

export type Persona = "past" | "future";

export type Fork = "reality" | "zoho" | "startup";
