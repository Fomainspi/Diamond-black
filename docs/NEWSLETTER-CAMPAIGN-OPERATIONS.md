# Newsletter campaign operations

1. Open `/admin/newsletter` and select **Create newsletter**.
2. Enter the internal campaign name, email subject, verified sender name, reply-to address and HTML email content.
3. Save the draft. Saving does not create or send an email campaign.
4. Review the isolated preview. Save again after every content change.
5. Send a test to up to five reviewer addresses.
6. Verify the received message, links, mobile layout, sender identity and unsubscribe footer.
7. Return to the editor, check the explicit authorization box and select **Send newsletter to audience**.
8. Confirm the campaign is marked SENT in the CMS and inspect delivery/reporting in Mailchimp.

## Safety

- Only send to contacts with valid newsletter consent and an active subscribed status. Mailchimp controls audience eligibility and unsubscribe suppression.
- Never place API credentials in browser code, source control, campaign content or screenshots.
- A campaign left in SENDING after a network/provider error requires manual reconciliation in Mailchimp before retrying.
- Saving a draft and sending a test do not authorize a full-audience send.
- Check the actual sender identity and reply-to email in Mailchimp before any production campaign.
