# Recursion ’27 × Lunova
The visual reference is a lunar observatory poster. Silver condensed display type and a violet italic festival theme sit beside crater photography and a zoomable orbital diagram. Generated artwork lives in public/art and is served locally.

Shared colour and type tokens live in src/styles/globals.css. Ink, silver, muted grey and lavender set the contrast. Barlow Condensed is the poster face, DM Sans is the reading face and Space Mono marks dates and categories. Feature styles are scoped to their page. Prefer native controls, visible focus and reduced-motion support. Festival dates use Indian English and are labelled as proposed.

The homepage prioritises discovery. Its viewer switches between a magnified moon and a recursive orbit model. Each satellite hosts a smaller pair of satellites. Depth is bounded at four, and reduced-motion users start with a still model.

Event pages show eligibility and entry format before registration. Registration uses native select menus so students can choose their sport using their phone’s familiar picker. A submitted application becomes a private status page with a durable link. Review and payment states come from PostgreSQL, never from component memory.

The admin workspace uses the same lunar palette with denser information. A fixed mission-control sidebar leads to the application queue and fee editor. Large editorial headings give each page a clear point of entry; compact status chips, restrained orbit accents and high-contrast cards help organisers scan without hiding operational details. The queue shows review and payment separately, supports status filters and name/email/reference search, and uses a real table that can scroll on narrow screens. Application detail presents the submitted roster and fee alongside the decision form. Buttons and inputs retain visible focus, labels, error text and disabled states.

Approval is a deliberate action. The reviewer sees the exact submitted data, including each Pondicherry University participant’s register number. The reviewer must confirm checking those numbers against an official record or ID; the app records that attestation. Rejection requires a reason visible on the student’s status page. The student sees the payment action only after approval. Paid applications show the issued pass link.
