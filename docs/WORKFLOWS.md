# n8n workflow exports

The `workflows/` directory contains the eight JSON exports available in the working project when
this repository was packaged. They were checked for valid JSON and scanned for common embedded
credential patterns. All top-level pinned execution data was removed to avoid distributing sample
customer data.

The reviewer destination in **Customer Support AI - 05 Human Approval.json** was replaced with
`REPLACE_WITH_AUTHORIZED_REVIEWER_EMAIL`. Configure an authorized recipient after importing the
workflow. Other n8n credentials are references, not exported secrets; reconnect them in n8n.

Import each file using n8n's **Import from File**, then:

1. Reconnect Google Sheets, Gmail, Slack, and model credentials as required by that workflow.
2. Set workflow-specific sheet/document identifiers and verify webhook authentication.
3. Configure and verify the authorized human-review destination before activation.
4. Publish required webhooks and configure matching server-only values in
   `frontend/.env.local`.
5. Test using authorized non-customer test data before enabling production traffic.

These files are the latest exports found in this project folder; their currency against a separately
deployed n8n instance has not been verified. No workflow was activated or modified remotely.
