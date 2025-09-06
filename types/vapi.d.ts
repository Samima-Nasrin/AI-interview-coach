export enum MessageRoleEnum {
  USER = "user",
  ASSISTANT = "assistant",
}

export interface SavedMessage {
  role: MessageRoleEnum;
  content: string;
}

export type TranscriptMessageType = "partial" | "final";