---
title: "Soft reserves and loot"
description: "Reserve items, roll, understand who wins, and run loot as master looter."
---

Reserve the items you want before the raid. When one drops, only the people who reserved it roll for it. Everything else is an open roll. Three boxes on this page let you practice in a real Solis window.

## Reserve an item

Open the raid, then its **Soft Res** tab. The tab only appears when the raid uses soft reserves.

![The Soft Res tab, with its parts numbered](images/soft-res.png)

1. **Search the loot** by name, slot or type. Try `ring`, `2h` or `plate chest`.
2. **Click an item** to reserve it. Items are listed boss by boss. Onyxia's bag, the Onyxia Hide Backpack, is there too.
3. **Click it again** to reserve it twice. That uses two of your reserves and gives you two rolls, and the better one counts. A third click lets it go.
4. **HR** beside an item means it is hard reserved for one player, so nobody else can reserve it.
5. **FR** means free roll. Nobody can reserve it, and everyone can roll on it when it drops.
6. **Yours** shows how many reserves you've used. Click the x to let one go.
7. **Raiders** shows everyone's count. Point at a name to see their items.
8. **Lock** is for raid leads. Once reserves are locked, players can't change theirs.

If an item you reserved becomes a hard reserve or a free roll, you get that reserve back. Pick something else, or ask a raid lead if reserves are locked. Solis tells you when [notifications](settings-skins-and-notifications.md#notifications) are set to Everything or Raids only.

Reserve before the boss dies. A reserve made after the kill doesn't count for that boss's loot.
{: .note .important}

**Try it yourself.** This opens a real Solis window right here, with a made-up guild in it. You're Gorrim, a warrior with two reserves. Nothing you do is saved or sent anywhere.
{: data-demo="raider"}

If the raid was [split in two](lineups-and-teams.md#split-a-raid), your reserves count in whichever raid you're in.

## When loot drops

A popup appears when the master looter starts a roll you can join.

![The roll popup, with Main Spec, Off Spec and Pass](images/roll-popup.png)

| Choice | What it does | Without Solis, type |
|---|---|---|
| **Main Spec** | You want it for the spec you raid as | `/roll 100` |
| **Off Spec** | You'd use it, but main specs go first | `/roll 99` |
| **Disenchant** | Enchanters only, on items nobody reserved | `/roll 98` |
| **Pass** | You're out | |

Your first roll counts. The popup has no X until you roll or pass, and after that the X only closes it.

**Passed by mistake?** Type the `/roll` from the table while the item is still open. It replaces your pass if the master looter has v0.5.5 or newer. An item closes when its time runs out, or as soon as everyone has rolled or passed.

If you tie for the win, the popup comes back as **Tie Reroll** and shows who you tied with. Press **Reroll** before the bar runs out.

![The tie reroll popup](images/tie-reroll.png)

## Who wins

**A reserved item** goes to the highest roll among the people who reserved it. Winning it never gives you a +1. If none of them are in the group, everyone can roll.

**Any other item** is decided in this order:

1. Main Spec, fewest +1s first
2. Off Spec
3. Disenchant

The highest roll wins between people on the same step.

### What a +1 is

Winning a Main Spec roll on an item nobody reserved gives you a +1. It puts you behind people with fewer +1s on later Main Spec rolls. It lasts for that raid only, and Off Spec wins don't give one.

Here is one roll, best first:

| Player | Roll | +1s | Place |
|---|---|---|---|
| Sable | Main Spec 63 | 0 | **Wins** |
| Torvin | Main Spec 2 | 0 | 2nd |
| Cinder | Main Spec 21 | 2 | 3rd |
| Sunniva | Off Spec 78 | 0 | 4th |

Cinder rolled higher than Torvin, but has two +1s. Sunniva had the highest number of all, but Off Spec comes after every Main Spec roll.

### See everyone's rolls

Unsure about a roll? Open the raid's **Drops** tab, which lists every item and its winner, boss by boss, first kill at the top. Click an item with an arrow to see who rolled what.

![The Drops tab with one item unfolded, its parts numbered](images/drops.png)

1. The item, its winner and the winning roll. Click it to open or close the list.
2. Every roll that counted, best first, with each player's +1s. **SR** is a roll on a reserved item. Two numbers in brackets are the rolls of someone who reserved it twice.
3. Rolls that didn't count, and why.
4. Who passed.
5. Who reserved the item but didn't roll or pass.

If nobody won and the master looter assigned the item, you can open it too.

| Reason | What happened |
|---|---|
| **Too early** or **Too late** | They rolled before the roll started or after it ended |
| **Rolled again** | Only the first roll counts |
| **Not reserved** | The item was reserved, but not by them |
| **Already won one** | They already won a copy of this item |
| **Not in the tie** | Only the tied players could reroll |
| **Wrong range** | They typed a roll Solis doesn't use, or picked Disenchant on a reserved item |

You only see the rolls if you were in the raid with Solis running. Everyone else sees just the winners.

## For raid leads

Loot rules belong to the raid. Set them when you make it, or later in its **Edit** tab.

| Setting | What it does | Starts at |
|---|---|---|
| **Soft reserve** | Turns the Soft Res tab on for this raid | Off |
| **Reserves each** | How many reserves each player gets, 1 to 5 | 2 |
| **Recipes** | Lets people reserve recipes too | Off |
| **+1** | Turn off to ignore +1s for this raid | On |
| **Roll time** | How long each roll runs, 10 to 120 seconds | 30 s |
| **Loot quality** | The lowest quality the loot window opens for. Reserved items, free rolls and Onyxia's bag always open it | Epic |
| **Roll duplicates once** | One roll for all copies of the same item. [How it works](#when-the-same-item-drops-twice) | Off |

**To hard reserve an item,** right-click it on the Soft Res tab and pick a raider or a pug. Officers and that raid's leads can do this. If the player isn't in the group when it drops, it becomes a normal roll.

**To make an item a free roll,** right-click it and pick **Free roll**. Nobody can soft reserve it, and everyone can roll on it. **Open to soft reserve** undoes a free roll or a hard reserve.

You can set both [before the invites go out](scheduling-raids.md#set-hard-reserves-before-the-invites). To practice first, use [the made-up raid below](#practice-as-a-raid-lead).

**To lock reserves,** press **Lock** under Raiders. Reserves never lock by themselves. If you're in the raid group around raid time, Solis also announces the lock to the raid.

### When the same item drops twice

Normally every copy gets its own roll. With **Roll duplicates once** on, everyone rolls once and the highest rolls win: two copies go to the top two, three to the top three.

- Nobody wins two copies, even if they reserved the item twice.
- A tie is only rerolled when it's for the last copy.
- If there are more copies than people who reserved it, the rest are open to everyone who hasn't won one.
- +1s work [as usual](#who-wins).

The master looter needs Solis v0.5.3 or newer for this, and so does the raid lead who turns it on.
{: .note .important}

### Reserve for someone else

Raid leads and officers can set reserves for anyone: pugs, guildmates without Solis, or someone who can't log in.

![The Soft Res tab while a raid lead picks items for a pug](images/pugs-reserve.png)

1. **Click their name** under **Raiders**. Pugs are marked, and you can see which guildmates don't have Solis.
2. **Pick their items** from the list, the same way you pick your own.
3. **Click Done.**

This also works while reserves are locked. The last change counts, so players with Solis can still change their own until you lock.

The master looter needs Solis v0.5.0 or newer, or reserves you set for others don't count in rolls.
{: .note .important}

### Practice as a raid lead

**Try it yourself.** Now you're Rowan, an officer. Hard reserve an item, make a free roll, reserve for someone else and lock the reserves, all in a made-up raid.
{: data-demo="lead"}

## For the master looter

Set the group to master loot. When a boss drops something good enough, the loot window opens by itself. To practice first, use [the made-up raid below](#practice-handing-out-loot).

![Solis asks which raid this is](images/which-raid.png)

![The loot window, with its parts numbered](images/loot-window.png)

1. **Pick the raid** when you zone in. Every roll and +1 is saved to that raid. Solis marks the best match for you.
2. **Tonight's raid** is shown under the boss. Click it if you picked the wrong one.
3. **Award** gives a hard reserved item to its player. There is no roll.
4. **Roll** starts a roll. Names beside the item are the people who reserved it.
5. **Rolls** come in best first. When it's over, the winner's row offers **Give**.
6. **Assign** hands an item to anyone you choose, with or without a roll.

Click an item that's been rolled to see every roll on it, with the winner highlighted and marked **Won**. The pin beside the X keeps the window open.

| Command | What it does |
|---|---|
| `/solis loot` | Shows or hides the loot window |
| `/solis roll [item]` | Starts a roll for an item you link |

### Practice handing out loot

**Try it yourself.** You're the master looter for a made-up raid of nine, and a boss just died. Award one item, roll the other two and give them out. The others roll by themselves.
{: data-demo="loot"}

## Common questions

<details markdown="1">
<summary><b>Can people without Solis roll?</b></summary>

Yes. Solis reads the game's own `/roll`, so they type `/roll 100` for Main Spec or `/roll 99` for Off Spec.

For a reserved item, the raid warning names everyone in the raid who reserved it, so they know they can roll with `/roll 100`.

</details>

<details markdown="1">
<summary><b>I reserved an item. Why wasn't I offered a roll?</b></summary>

Check the Soft Res tab. The usual reasons are that the item was hard reserved for someone else, or that you reserved it after the boss died.

</details>

<details markdown="1">
<summary><b>Where can I see who got what?</b></summary>

Open the raid and look at its **Drops** tab. It appears after the first item is won, and lists each winner boss by boss, in the order they were killed. Click an item there to [see everyone's rolls](#see-everyones-rolls). Items handed out through the game's own menu aren't listed. Drops are kept for 14 days after the raid.

</details>

<details markdown="1">
<summary><b>Do reserves and +1s work in a 5-player dungeon?</b></summary>

No. They belong to raids scheduled in Solis. Anywhere else, rolls are plain Main Spec and Off Spec.

</details>
