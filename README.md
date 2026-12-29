# Drama Editor Kit site

Made by Daryl Albotra.

A single-page site: `index.html` plus `skill-files.json`. Host both files from the same folder (GitHub Pages works).

## What this build is
- A preview of the dashboard running outside Claude.
- Sign-in is checked in the browser against a salted hash. It keeps casual visitors out, but everything in `index.html` can still be read by anyone who downloads the file. Do not treat it as protection for private figures.
- Data (profile, scripts, credits, activity, access) is saved in the visitor's own browser. It is not shared between people or devices.

## Not connected yet
These need a small server (for example Supabase or Firebase for sign-in and data, and a server function holding the API keys):
- Real accounts for each editor, with their own records and a live team view
- Building a plan from a script, and the revision chat (Claude API)
- Live Higgsfield credits
- Reading a Google Doc from its link
