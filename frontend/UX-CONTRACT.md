# Lunova registration and admin UX contract

## Student flow

1. `/register` asks whether the applicant belongs to Pondicherry University or another institution. Internal applicants select an eligible sport, enter all participants and register numbers, review, then submit. External applicants enter participant details without selecting events.
2. Submission creates a `submitted` / `unpaid` application and opens `/application/[token]`. This private URL is the applicant’s way back to the decision. The page can be refreshed; its state comes from the database.
3. While submitted, the page explains review is pending and offers no payment. A rejection shows the admin’s reason. Approval shows the fee and payment action. Captured payment opens the pass.
4. The copy action copies the private link; the applicant is told to save it. Email delivery and recovery do not exist yet.

## Admin flow

1. `/admin/login` establishes a signed, HttpOnly session. All admin pages and write APIs require it. Logout clears the cookie.
2. `/admin/applications` opens with queue counts, status tabs, search and paginated results. Filters use URL parameters, so a refresh preserves the view. Review and payment have separate columns.
3. `/admin/applications/[id]` shows the complete submission, roster, fee and payment state. Approval requires a positive fee. For an internal application, approval also requires all register numbers and an explicit manual verification attestation. Rejection requires a reason. A submitted application can be decided once.
4. `/admin/fees` sets the outside Fest Pass fee and individual sports fees. It affects the fee displayed to approved applicants and checked when a payment order is created.

## States and recovery

`submitted → accepted → pending payment → paid → pass issued` or `submitted → rejected`. Admin decisions are stored in PostgreSQL. Duplicate review attempts return a conflict. Payment order creation rejects submitted or rejected applications. The UI shows server errors inline and keeps entered review notes if saving fails. A closed Razorpay checkout leaves the approved application accessible through its private URL.
