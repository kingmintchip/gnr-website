# Whiteboard server

The live part of gnrshow.com/whiteboard. Runs on Cloudflare Workers (free plan).

Settings to add in the Cloudflare dashboard, under the Worker's Settings > Variables and Secrets:

| Name | Type | What it is |
| --- | --- | --- |
| DISCORD_CLIENT_SECRET | Secret | Same page |
| MOD_IDS | Text | Discord user IDs of the mods, separated by commas |

The Discord app ID and server ID are in `wrangler.toml`.

In the Discord developer portal, add this redirect: `https://<worker address>/callback`

Then put the worker address in `whiteboard/config.js`.
