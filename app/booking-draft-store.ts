import type { BookingDraft } from "./booking-domain";

export class InMemoryBookingDraftStore {
  private readonly drafts = new Map<string, BookingDraft>();

  get(draftId: string): BookingDraft | undefined {
    return this.drafts.get(draftId);
  }

  set(draft: BookingDraft): void {
    this.drafts.set(draft.draftId, draft);
  }

  delete(draftId: string): void {
    this.drafts.delete(draftId);
  }

  clear(): void {
    this.drafts.clear();
  }
}

export const bookingDraftStore = new InMemoryBookingDraftStore();
