# Whiteboard server

The live part of gnrshow.com/whiteboard. Runs on Cloudflare Workers (free plan).

Settings to add in the Cloudflare dashboard, under the Worker's Settings > Variables and Secrets:

| Name | Type | What it is |
| --- | --- | --- |
| DISCORD_CLIENT_ID | Text | From the Discord developer portal, OAuth2 page |
| DISCORD_CLIENT_SECRET | Secret | Same page |
| TOKEN_SECRET | Secret | Any long random string |
| MOD_IDS | Text | Discord user IDs of the mods, separated by commas |
| GUILD_ID | Text, optional | Only members of this Discord server can post |
| MOD_WEBHOOK | Secret, optional | Discord webhook that announces images waiting for approval |

In the Discord developer portal, add this redirect: `https://<worker address>/callback`

Then put the worker address in `whiteboard/config.js`.
