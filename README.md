# Beat Map

**A free tool for actors to do beat work on a monologue or scene, then print a clean script for rehearsal.**

Paste in your text, drop a slash ( / ) wherever something changes, give every beat a tactic
("To charm him", "To corner her"), try different versions, and print a one-page script with
each tactic written above its beat. Then practise your lines with first-letter and cue-card drills.

**Try it: https://elsa7364.github.io/beat-map/**

It runs in your web browser on a laptop or a phone. There's no account, no server and no tracking:
your work stays on your device.

---

## What you can do

| Step | What it does |
|---|---|
| **1. Set up** | Paste your monologue or scene. Fill in **Scene**, **Character** and **Scene Objective**. |
| **2. Beats** | Tap between any two words to add a slash. For each beat choose its type (**physical, tonal, topical, tactical**), tick *after a discovery* if it fits, and write the tactic. A verb bank fills in as you type, and gentle tips point out tactics that won't play well. |
| **3. Versions** | Copy a version to try another choice (beat 4 as "to threaten" instead of "to amuse"). Write down what happened when you tried it out loud. Compare two versions side by side. |
| **4. Script** | A large, clean script: header at the top, tactic above each beat, slashes in the text. Show or hide beat types. Print it or save it as a PDF; it shrinks to fit one page when it can. |
| **5. Practice** | **Read** it through, run it from **First Letters** only (tap a word to check it), or drill **Cue Cards** (see the tactic and the line before, then reveal yours). |

Your work saves automatically in your browser. Use **File → Export** to back it up as a file or
send it to your monologue partner, and **File → Import** to open one.

## A quick refresher on beats and tactics

- A **beat** is a moment where something changes, in your character or around them. Beats also
  come right after a **discovery**, when you notice something your partner said or did.
- There are four kinds:
  - **Physical:** something changes in the space (an entrance, an exit, an object, the weather).
  - **Tonal:** the temperature of the scene changes.
  - **Topical:** the subject changes.
  - **Tactical:** you switch strategy.
- Between two beats you play one **tactic**, written as **"To [active verb] him / her / them."**
- The scene has one **Scene Objective** at the top, also starting with "To…".
- Good tactics are things you *do to* the other person. Beat Map gives you a tip (it never blocks
  you) when a tactic:
  - uses "to be"
  - names a feeling
  - is phrased as a negative ("to not…")
  - uses a verb you can't do to someone ("to contemplate", "to arrive")
  - doesn't say who it's aimed at

  Say it out loud as "I want to ___ her." If it sounds odd, try another verb.

## Using it

### Online
Open **https://elsa7364.github.io/beat-map/**. After the first
visit it works offline too. On a phone you can use **Share → Add to Home Screen** to get an app icon.

### On your own computer
1. Download this project (green **Code** button → **Download ZIP**) and unzip it.
2. Double-click `index.html`. That's it.

Offline mode needs the page to be served instead of opened as a file. If you have Python:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

### Keyboard
Everything works without a mouse.

- **Beats tab:** press Tab to get into the text, ← → to move between words, ↑ ↓ to jump between
  beats, **Enter** to add or open a beat, **Delete** to remove it, **Esc** to go back to the text.
- **Tactic box:** ↓ ↑ to choose a suggested verb, **Enter** to pick it.
- **Cue cards:** **Space** reveals the line, ← → move between cards.

### Scenes with more than one character
Start each speech with the character's name in capitals, followed by a colon or a full stop:

```
LOMOV: I shall try to be brief.
NATALYA STEPANOVNA: Excuse my interrupting you.
```

Put your character's name in **Character** exactly as it appears in the text. Then your partner's
lines are dimmed, First Letters hides only your lines, and Cue Cards gives you one card per speech
with your partner's line as the cue.

## Your work and your privacy
- Everything is saved in your browser's local storage on this device. Nothing is uploaded.
- Clearing your browser data deletes your scripts, so **export a backup** (File → Back up all
  scripts) now and then.
- The exported `.beatmap.json` file is plain text. You can email it or drop it in a shared folder.
- If you're working on a copyrighted play, keep your exported files to yourself and your scene
  partner. Don't post them publicly.

## Contributing

Beat Map is deliberately simple so acting students (not just programmers) can help.

**The technology:** plain HTML, CSS and JavaScript, with no framework, no build step and nothing
to install. Each file is loaded with an ordinary `<script>` tag, which is why the app works when
you double-click `index.html`. GitHub Pages serves the same files as they are.

```
index.html            the page
styles.css            all styles (light and dark colors are set at the top)
print.css             what the printed script looks like
sw.js                 offline support (bump VERSION when you change files)
data/verbs.js         the verb bank: one verb per line, edit freely
data/check-words.js   words the tactic tips look for
js/tokenize.js        splits text into words, lines and speaker names
js/checks.js          the tactic tips
js/model.js           beats, versions, comparing, cue cards (no screen code)
js/store.js           saving in the browser
js/setup.js, beats.js, versions.js, script-view.js, practice.js   one file per tab
js/picker.js          the tactic type-ahead and verb bank
js/io.js, app.js      import/export and the app shell
samples/              public domain sample scripts
tests.html, tests/    open tests.html in a browser; everything should be green
```

**To make a change:**
1. Fork the repository on GitHub and download your fork.
2. Change what you want, then open `index.html` to try it and `tests.html` to run the tests.
3. Commit with a clear message and open a pull request explaining what you changed and why.

**Good first contributions:** add verbs to `data/verbs.js`, improve the wording of a tip in
`js/checks.js`, add a public domain sample, or fix something that's awkward on your phone.

**House rules:**
- **Only public domain texts in `samples/`.** Shakespeare, or Chekhov and Ibsen in translations
  old enough to be public domain (a translation has its own copyright, so check the translator).
  Say where the text came from in the sample. Never add copyrighted plays or monologues, even short
  excerpts.
- **Don't add class handouts or textbook pages**, and don't copy their wording into help text.
  Write explanations in your own words. (`.gitignore` already blocks PDFs and Word files.)
- **Keep it accessible:** everything must work with a keyboard, and text must keep at least
  4.5:1 contrast in both light and dark mode.
- **Keep it private:** no analytics, trackers, accounts or calls to outside servers.

## Credits and license

- Sample texts: William Shakespeare, *Hamlet* (public domain); Anton Chekhov, *The Proposal*,
  translated by Julius West (1916, public domain).
- The verb bank is a list of ordinary English verbs, sorted and edited for this project.
- Code released under the [MIT License](LICENSE). Use it, change it, share it.
