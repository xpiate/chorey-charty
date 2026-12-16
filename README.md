<p align="center"><img src="icons/icon-192.png" width="96" alt="Dusty the dust bunny, the Chorey Charty icon"></p>

<h1 align="center">Chorey Charty</h1>

<p align="center">A weekly sticker chart for chores, made for the iPad Home Screen and kept by Dusty the dust bunny.<br>
<a href="https://xpiate.github.io/chorey-charty/"><b>Open Chorey Charty</b></a></p>

<p align="center"><img src="docs/chart.jpg" width="560" alt="Ava's week: six chores down the side, Monday to Sunday across the top, red star stickers on finished days, a progress ring on a checklist chore, and dashes on days a chore is off"></p>

## What it does

- **A notebook with one page per person.** Tap **+ Add Person** and they get their own divider tab in their color. Tap the name on the selected tab to type or change it. Each tab shows how many of today's chores are done (like 3/4), and **Duplicate Chart** at the bottom makes an exact copy of a chart. The bottom buttons (Remove This Chart, Duplicate Chart, Clear Week) take a color that complements the chart's background. A new page can copy someone else's chores, start with 3 starter chores (one with a checklist), or start empty.
- **Monday to Sunday, with days per chore.** Each chore picks which days it happens (Every Day, Weekdays, Weekends, or any days you tap, like Tuesday and Friday for the trash). Days off show a dash and don't count toward totals.
- **Week or Today.** The Week view shows the whole chart. The Today view shows just today's chores as big cards that are easy for kids to tap.
- **Add chores** from the "+ Add A Chore" row at the bottom of each page. Drag the dots beside a chore to reorder the rows. Tap a chore's name to rename it, change its days, give it a checklist or delete it.
- **Chores with checklists.** One chore can hold several steps, like "Tidy bedroom" → hamper, toys, floor, desk, trash. A ring fills as steps are ticked, and the day earns a sticker when every step is done.
- **Their own look.** The cog at the top right of each page opens colors and stickers: each chart picks a background color, a sticker shape (stars, hearts, flowers, paw prints, moons, lightning, crowns, smiley faces, suns, rockets, frogs, unicorns, butterflies, race cars, trees or strawberries) and a sticker color. Backgrounds and sticker colors both come in pastel and dark red, orange, yellow, green, blue, indigo and violet, plus silver and gold. On a dark background the page text turns light so it stays readable. The chart keeps its true color in dark mode too.
- **Good attitude jar.** Each day has a little jar at the bottom of the chart (and on the Today view). Each tap adds glitter in the chart's background color, and 3 taps fill it: the jar sparkles, a "Behavior Bonus!" card pops up, and that day earns a behavior bonus. Every tap can be undone, and Clear Week empties the jars.
- **Fireworks** when the last chore of a day is done, and a bigger fireworks finale when every sticker of the week is filled. Starting mid-week counts too: leave the earlier days empty, fill every day from then on, and the finale still plays. Dusty hops for every sticker. Turning on Reduce Motion keeps it calm.
- **A fresh start each week.** **Clear Week** at the bottom of the page takes the stickers off and moves the chart to its next Monday-to-Sunday week (cleared mid-week, it moves to the coming Monday). Chores and checklists stay, and you can undo. Each chart keeps its own week, and when a new week starts the app offers to clear last week's stickers.
- **Swipe down to refresh.** Pull down from the top of the page and Dusty comes down and hops while the app reloads with today's date. It also notices a new day on its own whenever it comes back on screen, and Dusty hops to show it.
- **Works offline** once it's installed.

<table>
<tr>
<td width="50%"><img src="docs/today.jpg" alt="The Today view on Saturday: four big chore cards, one with a star sticker and one with a checklist ring"></td>
<td width="50%"><img src="docs/checklist.jpg" alt="A chore's checklist open for Wednesday, two of five steps ticked"></td>
</tr>
<tr>
<td align="center">Today view</td>
<td align="center">Checklist inside a chore</td>
</tr>
<tr>
<td width="50%"><img src="docs/colors.jpg" alt="The colors and stickers panel on Sam's chart: sky background, heart stickers, pink sticker color"></td>
<td width="50%"><img src="docs/finale.jpg" alt="The whole-week finale: fireworks over a chart full of stars and a Whole week done! card"></td>
</tr>
<tr>
<td align="center">Colors &amp; stickers per chart</td>
<td align="center">Whole-week finale</td>
</tr>
<tr>
<td width="50%"><img src="docs/bonus.jpg" alt="A full good attitude jar and a Behavior Bonus! card with glitter over the chart"></td>
<td width="50%"></td>
</tr>
<tr>
<td align="center">Good attitude jar and behavior bonus</td>
<td></td>
</tr>
</table>

<sub>Screenshots use sample names.</sub>

## Install on an iPad

1. Open **https://xpiate.github.io/chorey-charty/** in Safari.
2. Tap Share, then **Add to Home Screen**.
3. From then on, open it from the Home Screen icon. The Home Screen app keeps its own storage, separate from Safari's, so set it up from there.

## Where the charts are saved

Everything is saved on the device itself, in the browser's local storage. Nothing is sent anywhere, and there are no accounts. Anyone else who opens the link gets their own blank chart.

The charts stay for as long as the app is on the Home Screen. They are lost if the app is deleted from the Home Screen, or the iPad is reset or replaced. To be safe:

- **Back Up File** saves every chart to one file. On an iPad it opens the Share menu, so you can Save to Files, AirDrop it or email it.
- **Restore** loads a backup file, on the same iPad or another one. You can undo right after.

## How it's built

Plain HTML, CSS and JavaScript, with no build step and no outside libraries.

| File | What it is |
| --- | --- |
| `index.html` | The page and its styles |
| `app.js` | Everything the app does |
| `sw.js` | Offline support (service worker) |
| `manifest.webmanifest` | Home Screen name, icon and colors |
| `icons/` | App icons, favicon and Dusty |
| `docs/` | README screenshots |

To run it locally, serve the folder with any static server, for example `python3 -m http.server`, and open the address it prints.

When you change any file, bump `CACHE` in `sw.js` and the `?v=` number on `app.js` (in `index.html` and `sw.js`), so installed copies and browser caches pick up the update together. The page sets a Content-Security-Policy that only allows its own files, so keep scripts in `app.js` rather than inline.
