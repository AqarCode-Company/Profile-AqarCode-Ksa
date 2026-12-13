/** A validated contact submission, the shape the contact endpoint accepts and stores. */
export interface ContactInput {
  readonly name: string;
  readonly email: string;
  readonly phone: string | null;
  readonly subject: string | null;
  readonly message: string;
  readonly locale: string;
  readonly sourcePage: string | null;
}

/** Why a contact submission was rejected. Rendered by the form, logged by the API. */
export type ContactErrorCode =
  | "name_required"
  | "name_too_long"
  | "email_invalid"
  | "email_too_long"
  | "phone_too_long"
  | "subject_too_long"
  | "message_too_short"
  | "message_too_long"
  | "source_page_too_long";

export type ContactParse =
  | { readonly ok: true; readonly value: ContactInput }
  | { readonly ok: false; readonly error: ContactErrorCode };
