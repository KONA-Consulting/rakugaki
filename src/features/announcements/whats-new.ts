import whatsNewGenerated from "./whats-new.generated.json"
import type { WhatsNewPayload } from "./storage"

export const whatsNewRelease = whatsNewGenerated as WhatsNewPayload
