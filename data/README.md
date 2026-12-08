# Data assets

This directory contains a sanitized, empty ticket-record schema template only. It is not a customer
database export and contains no live records.

No standalone knowledge-base file or database dump was present in the supplied project. The intake
workflow references its configured knowledge source in n8n; that source must be exported separately
through an authorized process if it should be versioned here. Do not commit execution logs, customer
messages, email addresses, or unredacted exports.

The template's empty fields reflect the ticket intake contract and the sheet columns visible in the
workflow export. Reconcile it with the deployed Google Sheet before using it as a migration/import
schema.
