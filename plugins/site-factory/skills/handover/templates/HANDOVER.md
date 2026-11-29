# Your website: <business name>

This is your guide to the website we built for you: what it does, what you own, and how to keep it running. It is kept up to date from the first conversation until the day we hand everything over. Anything still open is marked TO CONFIRM.

This document never contains a password, key, code or account number. It tells you where those are kept, never what they are.

## 1. Your website at a glance
- What it is:
- What it does for your visitors:
- The one action it is built to produce:

## 2. What you own
Every account and asset behind your website, and whose name it is in.
- Domain: Your domain is registered at <registrar> in <business name>'s name, renews on <date>, charged to your card.
- Hosting:
- Website code:
- Other accounts:

Not yet in your name, and what you need to do:
- TO CONFIRM

## 3. Logins and access
- Where each login lives: in your own password manager, never in this document.
- Who has access besides you:
- How to remove someone's access:

## 4. Licences and what stays licensed
- Owned by you outright:
- Licensed to you:
- Needs your own licence:
- Does not transfer to you:

## 5. How to make changes
- What you can change yourself, and where:
- What needs a developer:
- What never to change: domain settings and the website's private settings at the host.

## 5b. How to update your site (only when you edit the site yourself; delete this section otherwise)
One page for each job you do in your site's admin, written from the task list we agreed (docs/ADMIN.md). Copy the block below once per task.

### <Task, in your words, for example "Add a finished job with photos">
- Who can do it:
- Where: log in at <your-site>/admin (or /studio on Sanity), then <menu item>.
- Steps:
  1.
  2.
  3.
- How you know it worked (what you see on the live site):
- If you make a mistake: every change is saved as a version; open the item, choose its earlier version and restore it.

## 6. Leads and bookings
- Where form messages and bookings arrive:
- How to check they are working:
- What to do if they stop:
- How long lead details are kept (the period you agreed), and who deletes them after:

## 6b. Your chatbot (only when the site has a model-backed chat; delete this section otherwise)
- What it answers: questions covered by your knowledge file (`lib/chat/knowledge.md`), in your words.
- What it refuses: anything not in that file, prices or promises you did not write, and requests to change its rules. It then gives your phone number or form.
- The line it always shows: "Automated assistant. Answers come from [business]'s published information; confirm anything important by phone." You are responsible for what it says, so keep the knowledge file current.
- How to change its answers: edit `lib/chat/knowledge.md`, sign the change off in writing (Decisions log), commit, and redeploy.
- Where conversations are logged and for how long:
- Monthly spend cap and alert (set in your Anthropic console): cap ____ per month, alert to ____.
- How to switch it off: set `CHAT_ENABLED` to `false` in the hosting dashboard and redeploy. The scripted FAQ takes over.
- The three accounts in your name: Anthropic (the model), Upstash (rate limits and logs), Cloudflare Turnstile (the human check). See OWNERSHIP.md.

## 6c. Customer accounts (only when your customers log in; delete this section otherwise)
- What your customers can do after they log in:
- How your staff help a customer who is locked out (the steps in the admin, and who does it):
- What personal details are kept, why, and for how long:
- What happens when a customer deletes their account:
- Who sends the account emails (verify, password reset, password changed): <email provider>, from your own account, with your domain's sending records set up so the emails are not marked as spam. See OWNERSHIP.md.

## 6d. Getting found (things only you can do)
Search engines decide where your site appears. Nobody can promise a position, and we do not. These are the tasks that help, and they need your own accounts:
- Claim and verify your Google Business Profile, if you serve customers locally.
- Choose the most accurate primary category for your business on the profile.
- Fill in your services, opening hours, service area and real photos of your work and your premises.
- Ask every customer for a review, not only the happy ones, with a direct link. Never pay or give a discount for a review, and never write one yourself. Reply to reviews, good and bad, politely and briefly.
- Keep your business name, address and phone number exactly the same everywhere: the site, the profile, directories and social pages.
- Add the site to Google Search Console and Bing Webmaster Tools in your own accounts and submit the sitemap (<your-site>/sitemap.xml) in both. We are added as a user only if you keep a care plan.
- What to expect, and when: a new site usually takes weeks to start appearing in search, and longer to settle. Search Console shows which searches you appear for; we read it with you at the 28-day check below.

## 7. Keeping it safe and running
- The 28-day check, 28 days after launch (date: ____, done by: ____): read the real visitor speed numbers (Core Web Vitals) from your site's analytics and the field section of PageSpeed Insights (a new site often has no field data there yet; then your analytics numbers are the source), and read Search Console for which pages are indexed and which searches you appear for. Anything outside Google's limits (loading 2.5 seconds, response to a tap 200 milliseconds, layout shift 0.1, each for three in four visits) gets fixed.
- Yearly renewals (what, date, cost):
- The monthly security check:
- Who applies security updates:
- Backups, and how to restore one:

## 8. If something breaks
- First checks:
- Who to contact:
- Care plan: TO CONFIRM

## 9. Launch record
- Go-live date:
- Your sign-off on the final site (date):
- Safety window to roll back ends:
- Your confirmation that you can log in to everything without us (date):

## 10. Decisions log
What was chosen along the way, and why, in plain words.
- <date>: <decision>, because <reason>.
