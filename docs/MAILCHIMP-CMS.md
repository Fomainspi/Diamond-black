# Mailchimp integration in the CMS

Diamond Black keeps Mailchimp as the source of truth for newsletter contacts. The CMS reads the existing Mailchimp Audience; it does not import, copy, or migrate contacts into PostgreSQL.

## Server configuration

Set these variables in the private production environment (never commit credentials):

- `NEWSLETTER_PROVIDER=mailchimp`
- `NEWSLETTER_API_KEY=<Mailchimp API key>`
- `NEWSLETTER_AUDIENCE_ID=<existing Audience ID>`
- `NEWSLETTER_DATA_CENTER=<Mailchimp data center, for example us20>`

The explicit `NEWSLETTER_DATA_CENTER` setting selects the Mailchimp API host. If omitted, the application infers the data center from the API key suffix. Keep the API key server-side only.

The API key must have permission to read and create campaigns for the configured Audience. The public signup endpoint retains double opt-in and sends new contacts to the same configured Audience with `status=pending`.

## CMS audience module

The protected route `/admin/newsletter` reads live audience totals and contacts from Mailchimp. It supports status filtering, name/email search, and pagination. Contact records are not duplicated in the Diamond Black database.

## Campaign management

The protected CMS provides:

- Create and edit local campaign drafts.
- Save draft content and sender metadata in PostgreSQL.
- Render an isolated HTML preview in the CMS.
- Create or synchronize a Mailchimp regular campaign when a test or send action is requested.
- Send test emails to one to five explicitly entered test addresses.
- Send to the configured Mailchimp Audience only after a required explicit confirmation checkbox.
- Record campaign status, Mailchimp campaign ID and sent timestamp; write audit events for draft, test and send operations.

Campaign statuses are `DRAFT`, `TESTED`, `SENDING` and `SENT`. A campaign marked `SENDING` after a provider error must be reconciled in Mailchimp before retrying; do not blindly send again. Mailchimp remains responsible for subscription status, unsubscribe handling, delivery and campaign reporting.

Before production sending, verify the sender identity and reply-to address in Mailchimp, confirm the API key has campaign permissions, and perform a test send. Mailchimp should append the required unsubscribe functionality to the campaign.
