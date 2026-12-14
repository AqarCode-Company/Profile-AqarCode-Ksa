# API error contract

Every JSON response from `apps/api` is one of two shapes. This document is the contract clients
can rely on; the codes below are the complete set as of this commit.

## The envelope

Success:

```json
{ "ok": true, "project": { "...": "..." } }
```

Failure:

```json
{ "ok": false, "error": "slug_taken" }
```

A response that never reached a controller carries the request id as well, so a reader can
quote it:

```json
{ "ok": false, "error": "request_failed", "requestId": "8f2c..." }
```

Nothing else. No exception text, no stack trace, no database message, no internal identifier.
`error` is a stable code from the list below; the message a person reads is chosen by the client,
which is what makes the same code render correctly in Arabic and English.

## Status codes

| Status | When                                                             | `error`                                                                 |
| ------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 200    | Success                                                          | -                                                                       |
| 201    | Created                                                          | -                                                                       |
| 400    | The request body or query did not validate                       | the parser's code, e.g. `slug_invalid`, `sort_invalid`                  |
| 401    | No session, or an expired one                                    | `not_signed_in`                                                         |
| 403    | Signed in, role lacks the permission                             | `forbidden`                                                             |
| 404    | The addressed row does not exist                                 | `not_found`                                                             |
| 409    | The request conflicts with current state                         | `slug_taken`, `email_taken`, `last_owner`, `self_delete`, `self_demote` |
| 500    | A fault the client cannot act on                                 | `internal_error`                                                        |
| any    | Rejected before routing, or an error the filter caught below 500 | `request_failed`                                                        |

A client should treat any 5xx as retryable-once and then report, quoting the `requestId` if there
is one. It must not parse the body for a reason: it carries none. The server logs the error name
and the route, never the exception message, which can carry a connection string or row contents.

## Rules

- **Codes are additive.** A code is never renamed or reused for a different meaning. New
  behaviour means a new code.
- **400 means "fix the request", 409 means "the world changed".** A form can show a 400 next to
  the field that failed; a 409 needs the reader to look at the current state.
- **The code is the whole message.** Clients localise by code. Anything a person needs beyond
  that comes from the row they were editing.
- **Validation happens before any write.** A 400 never leaves a partial change behind, and a
  mutation that fails on its audit record fails whole rather than committing unaudited.

## Codes by resource

### Projects (`AdminProjectErrorCode`)

| Code                   | Status | Meaning                                             |
| ---------------------- | ------ | --------------------------------------------------- |
| `slug_required`        | 400    | No slug in the body                                 |
| `slug_invalid`         | 400    | Slug has characters or a shape the URL cannot carry |
| `slug_taken`           | 409    | Another project already has this slug               |
| `title_required`       | 400    | A title is missing in one or both languages         |
| `summary_required`     | 400    | A summary is missing in one or both languages       |
| `category_invalid`     | 400    | Category is not one of the catalogue slugs          |
| `cover_required`       | 400    | No cover image                                      |
| `cover_invalid`        | 400    | Cover is not a safe local path or HTTP(S) URL       |
| `url_invalid`          | 400    | Optional links must be valid HTTP(S) URLs           |
| `description_too_long` | 400    | A description exceeds 8,000 characters              |
| `stack_invalid`        | 400    | The stack exceeds its item or per-item limit        |
| `sort_order_invalid`   | 400    | Sort order is not a whole number in range           |
| `version_invalid`      | 400    | Version label has a shape the page cannot render    |
| `component_invalid`    | 400    | A component entry is incomplete or too long         |
| `relation_invalid`     | 400    | A related-project entry is malformed                |
| `relation_self`        | 400    | A project cannot relate to itself                   |
| `relation_missing`     | 400    | A related slug is not in the catalogue              |

### Story chapters (`StoryChapterErrorCode`)

| Code                 | Status | Meaning                                    |
| -------------------- | ------ | ------------------------------------------ |
| `slug_invalid`       | 400    | Slug missing or unusable                   |
| `slug_taken`         | 409    | Another chapter has this slug              |
| `year_invalid`       | 400    | Year is not a value the page can render    |
| `text_required`      | 400    | A required text field is empty or too long |
| `projects_invalid`   | 400    | The project list is malformed or too long  |
| `stack_invalid`      | 400    | The stack list is malformed or too long    |
| `sort_order_invalid` | 400    | Sort order is not a whole number in range  |

### Technology groups (`TechErrorCode`)

| Code                   | Status | Meaning                                   |
| ---------------------- | ------ | ----------------------------------------- |
| `title_required`       | 400    | A group title is missing                  |
| `description_required` | 400    | A group description is missing            |
| `item_invalid`         | 400    | A technology entry is incomplete          |
| `icon_invalid`         | 400    | The icon key is not one the site ships    |
| `sort_order_invalid`   | 400    | Sort order is not a whole number in range |

### Admin accounts (`UserErrorCode`)

| Code             | Status | Meaning                                   |
| ---------------- | ------ | ----------------------------------------- |
| `email_invalid`  | 400    | Not an email address                      |
| `email_taken`    | 409    | Another admin already uses it             |
| `name_required`  | 400    | No name                                   |
| `password_short` | 400    | Below the minimum length                  |
| `role_invalid`   | 400    | Role is not `OWNER` or `EDITOR`           |
| `last_owner`     | 409    | This would leave the system with no owner |
| `self_delete`    | 409    | An admin cannot delete their own account  |
| `self_demote`    | 409    | An owner cannot demote themselves         |

### Contact intake (`ContactErrorCode`)

| Code                   | Status | Meaning                                     |
| ---------------------- | ------ | ------------------------------------------- |
| `name_required`        | 400    | No name                                     |
| `name_too_long`        | 400    | Above the length limit                      |
| `email_invalid`        | 400    | Not an email address                        |
| `email_too_long`       | 400    | Above the length limit                      |
| `phone_too_long`       | 400    | Above the length limit                      |
| `subject_too_long`     | 400    | Above the length limit                      |
| `message_too_short`    | 400    | Below the minimum, so not a real enquiry    |
| `message_too_long`     | 400    | Above the length limit                      |
| `source_page_too_long` | 400    | The referrer field is longer than the limit |

### Shared by every resource

| Code                | Status | Meaning                                                             |
| ------------------- | ------ | ------------------------------------------------------------------- |
| `not_found`         | 404    | The row does not exist, or was deleted between read and write       |
| `not_signed_in`     | 401    | No bearer token, or the session expired                             |
| `forbidden`         | 403    | The role lacks the permission for this mutation                     |
| `page_invalid`      | 400    | `page` is not a positive whole number                               |
| `page_size_invalid` | 400    | `pageSize` is outside the allowed range                             |
| `sort_invalid`      | 400    | `sort` is not a column this endpoint exposes                        |
| `order_invalid`     | 400    | `order` is not `asc` or `desc`                                      |
| `status_invalid`    | 400    | The status filter or body value is not a known status               |
| `internal_error`    | 500    | The server faulted; nothing about it is exposed to the client       |
| `request_failed`    | 4xx    | Rejected before a controller ran (unknown route, malformed request) |

## Keeping this document honest

`apps/api/src/admin/error-codes.test.ts` reads the five code unions from source and fails if any
code is missing from this file, so a new code cannot ship undocumented.
