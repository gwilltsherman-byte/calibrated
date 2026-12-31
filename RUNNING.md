# Using Calibrated

[Open Calibrated](https://gwilltsherman-byte.github.io/calibrated/) in Safari on
your iPhone or Mac. It needs no account, keeps your workouts on your device and
works offline once it has loaded.

It is a workout log with a rest timer and plate math, a plan builder, a library
of 1,671 exercises with drawings of the start and the end, and 42 evidence
topics that link to the 136 papers behind its suggestions.

## Install the app

1. Open [Calibrated](https://gwilltsherman-byte.github.io/calibrated/) in Safari.
2. **iPhone:** choose **Share > Add to Home Screen**, then **Add**.
   If offered, leave **Open as Web App** enabled.
3. **Mac with macOS Sonoma 14 or later:** choose **File > Add to Dock**, then **Add**.
4. Open the new icon before you log a workout. Safari and an installed app may
   keep separate data.

On an iPhone, install it. A browser may clear the data of a website you have not
opened for a while, and an app on the Home Screen keeps its data.

After the first load, the app opens and works without an internet connection.
Links to papers still need one.

## First use

The first screen builds a plan while you answer its questions. Choose **Use this
plan** to keep it, or **Skip, just log** to start without one. **Look around with
sample data** fills the app with ten weeks of made-up training, which you can
remove again on **Today** or in **Settings > Your data**.

On **Today**, choose **Start workout**. Set the weight, the reps and the RIR, then
choose **Log set**. The rest timer starts by itself, and **Finish** saves the
workout.

RIR means reps in reserve: how many more good reps you could have done. If you
prefer RPE, or neither, change it in **Settings > Workout**.

## Change how a workout looks

At the top of a workout, choose **Tabs** to see one exercise at a time, or
**List** to see them all on one page. The app remembers your choice. The days of
a plan have the same switch.

## Change your plan

On **Plan**, choose **Edit**. There you can add, swap, reorder and remove
exercises and days.

To leave out a body part, find it under **Body parts** and choose **Remove**. Its
exercises go, and **Add back** brings some in again. You can also untick body
parts while you build a plan or pick a template.

To swap an exercise during a workout, tap the two arrows beside its name. The
plan stays as it is unless you choose **Keep in plan**.

## Settings

**Settings** is the sliders button at the top of the screen on a phone, and at
the bottom of the menu on a computer. It has the theme and text size, units, rest
times, weekly targets, your gyms and their equipment, and your data.

## Saved workouts and backups

Your workouts, plans and settings stay saved on this device when you close and
reopen the app. They do not sync between devices. In **Settings > Your data**,
**Export** beside **Backup** saves them in one file; on iPhone it opens the share
sheet, where **Save to Files** keeps it. To move to another device, use
**Import** there, choose that file, then **Merge** or **Replace**. A workout that
is still running is not in the backup, so finish it first.

**Spreadsheet** saves every set as a CSV file. **Import** also reads CSV exports
from Strong and Hevy. If you logged workouts in the older copy on claude.ai,
export a backup there and import it here.

Private browsing and clearing website data can remove saved workouts, so save a
backup before doing either.

## Where the suggestions come from

The app works out your next weight and reps from the sets you logged, and counts
weekly sets for each muscle against a target. **Evidence** in the app explains
the research behind each rule, how sure it is and where it falls short, with a
link to every paper. **Settings** lets you change the rules you disagree with.
It is general information, not medical advice.

## Run a local copy on Mac

Install Python 3 if `python3 --version` is unavailable, then run:

```sh
git clone https://github.com/gwilltsherman-byte/calibrated.git
cd calibrated
python3 -m http.server 8765 --bind 127.0.0.1
```

If you already downloaded this repository, skip the clone and enter that folder.
Open `http://localhost:8765`. Keep Terminal open; Control-C stops the server.
There is no dependency installation or build step. A local copy keeps its own
saved workouts, separate from the published app.

## Host it on GitHub Pages

In the repository's Settings, Pages, choose **Deploy from a branch**, select
`main` and `/(root)`, then save. GitHub publishes the files as they are. On a
free GitHub account, the repository must be public for Pages to publish it.

Installed copies pick up a published change the next time they open online, or
the time after that on a slow connection.

## Rebuild the exercise and evidence data

The app reads its exercises and evidence from `data/`. Do not edit those files by
hand. Change the text in `tools/exercises`, the topics in
`tools/build_evidence.py` or the papers in `tools/refs_all.json`, then run:

```sh
python3 tools/build_exercises.py
python3 tools/build_evidence.py
```

Both list the mistakes they find, such as an unknown muscle or a missing paper.

## For contributors

`index.html` is the page, `css/` its styles and `js/` the app, with one file for
each screen. `js/science.js` holds the training rules, `js/planner.js` builds
plans, `js/figure.js` draws the figures and `js/store.js` saves your data in the
browser's `calibrated` database. `js/store.js` can also sync through a Claude
account when the app runs inside claude.ai; on this website that part stays off.

`sw.js` keeps the offline copy. Add every new app file to its list;
`tests/files.py` reports any that are missing. The font in `assets/fonts` is
Archivo, under the SIL Open Font License. `python3 tools/make_icons.py` draws the
icons.

Run the checks from the repository folder. The first one needs a Mac.

```sh
sh tests/engine.sh
python3 tests/files.py
python3 tools/serve.py 4173
```

`tests/engine.sh` checks the training rules and builds 5,472 plans. With the
server from the last line running, open these two pages; each runs by itself and
puts the result in its title:

- `http://localhost:4173/tests/offline.html` checks offline use and updates.
- `http://localhost:4173/tests/sync.html` checks saving, syncing and iPhone files.

The other files in `tests/` are helpers for the browser console, explained in
their first lines. Some start by erasing what that browser saved, so use a
private window.
`tools/figures.html?n=200` shows the start and end of every figure.
