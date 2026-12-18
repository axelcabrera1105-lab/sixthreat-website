SIXTHREAT WEBSITE — DISCORD MEMBER SYNC EDITION

WHAT THIS VERSION DOES
- Loads members from Discord server 1452952905903509537.
- Displays Discord avatar, display name/username, and highest assigned role.
- Refreshes on page load and every 5 minutes while the page remains open.
- Keeps the bot token on Netlify server-side; it is not included in public JavaScript.

IMPORTANT
- This is periodic refresh, not instant push. Changes appear on next page load or refresh interval.
- The bot needs Server Members Intent enabled and must remain in the server.
- This first version requests up to 1,000 members. Pagination is needed if the server grows beyond that.
- Netlify Functions do not run by double-clicking index.html; deploy to Netlify to test.

NETLIFY SETUP
1. Deploy the full contents of this folder to your existing Netlify site. Keep netlify.toml and the netlify/ folder in the deployed root.
2. In Netlify, open Site configuration / Project configuration > Environment variables.
3. Add DISCORD_BOT_TOKEN as the key and paste your bot token as its value directly in Netlify. Never paste it into ChatGPT, index.html, script.js, or a public repository.
4. Trigger a new deploy after adding the variable.
5. Test https://YOUR-SITE/.netlify/functions/members. It should return JSON with a members array.
6. Open the website and check the Members section.

BOT SETTINGS
- Server Members Intent: ON.
- No need to enable Presence Intent or Message Content Intent for this feature.
- If the token was exposed, reset it immediately and update Netlify's environment variable.
