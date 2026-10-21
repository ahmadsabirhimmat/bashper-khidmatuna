import { apiRequest } from "@/src/services/api";

// CallEventPayload is the note sent when someone taps Call. It is not a recording of the phone conversation.
export interface CallEventPayload {
  // phoneNumber is the number that was dialed.
  phoneNumber: string;
  serviceType?: string;
  serviceName?: string;
  organization?: string;
  contactId?: string;
  // source is directory for an approved listing and critical for 119 or 102.
  source?: "directory" | "critical";
  district?: string;
}

// reportCallEvent posts that tap to /api/calls.
// token is optional, so a guest tap is still recorded. The admin call log reads these rows later.
export const reportCallEvent = (payload: CallEventPayload, token?: string) =>
  apiRequest<{ id: string }>(
    "/api/calls",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    token
  );
