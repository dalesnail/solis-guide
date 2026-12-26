---
title: "Commands and troubleshooting"
description: "Slash commands, and what to check when something is missing."
---

## Commands

| Command | What it does |
|---|---|
| `/solis` | Opens or closes the window |
| `/solis tour` | Shows the welcome tour again |
| `/solis loot` | Shows or hides the loot window |
| `/solis roll [item]` | Starts a roll for an item you link, as master looter |
| `/solis versions` | Lists which version each guildmate has |
| `/solis sync` | Checks for new data now |
| `/solis wipe guild` | Clears this guild's saved data on your side and gets it again from guildmates |
| `/solis modules` | Lists the parts of Solis and whether they're on |

## Something is missing or old

1. **Check that someone else with Solis is online.** Data comes from guildmates, so with nobody on there's nothing to catch up from.
2. **Give it a few minutes** after logging in, or type `/solis sync`.
3. **Check for an update.** The Guild tab tells you if there's a newer version.
4. **As a last step,** type `/solis wipe guild` while guildmates are online. It removes your copy and collects it again.

Don't use `/solis wipe guild` when you're the only one online with Solis. There would be nobody to get the data back from.
{: .note .warning}

## Common questions

<details markdown="1">
<summary><b>Does everyone in the guild need Solis?</b></summary>

No, but the more people have it, the more complete it is. People without it can't sign up or reserve items themselves, but a raid lead can [reserve for them](soft-reserves-and-loot.md#reserve-for-someone-else). They can still join open rolls by typing `/roll 100` or `/roll 99`.

</details>

<details markdown="1">
<summary><b>Do we all need the same version?</b></summary>

No. Different versions can share data, though new features only work for people who have them. Raid leads and the master looter should update first. If an update is required, Solis says so.

</details>

<details markdown="1">
<summary><b>Someone's recipes are missing.</b></summary>

They need to open that profession's window once with Solis installed.

</details>

<details markdown="1">
<summary><b>The bank is empty or out of date.</b></summary>

It updates when someone with Solis opens the guild bank in the game.

</details>

<details markdown="1">
<summary><b>The loot window didn't open.</b></summary>

It opens for the master looter, when the loot method is master loot and an item is good enough. For a scheduled raid that is **Loot quality** on its Edit tab. Anywhere else it's **Master Loot Window** in Settings > General. You can always open it with `/solis loot`.

</details>

<details markdown="1">
<summary><b>The times are wrong.</b></summary>

Pick your time zone in **Settings > General**. Automatic uses your computer's clock.

</details>

## Found a bug?

Leave a comment on the Solis page on CurseForge. Say what you were doing, what happened, and which version you have. The version is at the bottom of **Settings > General**.
