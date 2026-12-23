# DIL & DENKLEM

English games for young learners (2nd to 6th grade), with a teacher area that tracks each student's progress.

**Live site:** https://dil-denklem.github.io/dildenklem.github.io/ · teacher area: https://dil-denklem.github.io/dildenklem.github.io/teacher/

| Folder | What it is |
|---|---|
| `animal-safari-quiz-v2/` | **Animal Safari**: pets, farm and wild animals, real animal sounds, animated animals |
| `clothes/` | **Clothes**: where you wear it, hot or cold, a pair of, colours |
| `body/` | **Body Parts**: touch the body part on the picture, one or two (feet, teeth), what we use it for |
| `grammar/` | **Grammar Quest**: 8 levels (first words to B1) × 20 stages on a winding map, with a placement test. Students go by level, not by class |
| `teacher/` | **Teacher area**: PIN login, classes and students, progress per skill, needs and advice, CSV export, backup |
| `animal-safari-quiz/` | **Animal Safari V1**: the classic version, kept as it was |
| `core/` | the engine shared by every game except V1: students, saving, quiz, memory, rush, tug of war, album, class mode |

The games are static web pages: GitHub Pages (or any web host) serves them as they are.
Node.js is used only on your computer, to test and build. Students never need it.

## How the games teach

- **Question banks per class** (Animal Safari / Clothes / Body Parts, 2nd · 3rd · 4th · 5th–6th grade): about 400 / 1,040 / 2,160 / 3,450 · 310 / 1,070 / 1,710 / 2,360 · 225 / 610 / 1,020 / 1,650 different questions. A game asks at most 20, in rounds, and rotates the kinds of question evenly.
- **Kinds of question**: sort into groups, name the picture, listen and find, true or false, odd one out, spelling, riddles, and the *Word builder* round: Turkish → English, counting with the right plural (three mice, two pairs of socks), colours (Clothes), missing letter, putting words in order.
- **After every answer**, the right answer is shown and spoken with its Turkish meaning; tip boxes explain the rule (a pair of, foot → feet).
- **Grammar Quest gates**: a stage opens only after 80 % (4 of 5) on the stage before; the checkpoint at the end of a level needs 85 % (17 of 20).

## Project layout

```
index.html                 home page listing the games and the teacher area
core/css/                  colours (institute blue and orange), buttons, screens
core/js/school.js          what is saved on the device: teachers, classes, students, every answer
core/js/vocab.js           question banks for Clothes and Body Parts, built from a word list
core/js/practice.js        Word builder questions shared by the three vocabulary games
core/js/screens/*.js       quiz, memory, rush, tug of war, album, class mode, learn mode, results
<game>/index.html          each game's page
<game>/offline.html        the whole game in one file: opens by double-click, no internet
<game>/js/                 the game's words and its own questions (pack.js / data.js)
grammar/js/topics.js       the 36 grammar topics, their rules (English and Turkish) and sentences
grammar/js/levels.js       the 20 stages of each level, pass marks, placement test
teacher/js/analysis.js     skill scores, trends, weak points, advice, CSV
tests/                     checks every word, every question, the grammar gates and the analysis
tools/serve.mjs            local web server
tools/build.mjs            builds every offline.html
.github/workflows/check.yml  runs the tests on GitHub after each upload
```

## With Node.js (optional, on your computer)

Install Node.js 18 or newer from nodejs.org, open a terminal in this folder, then:

| Command | What it does |
|---|---|
| `npm install` | once: installs esbuild, used by the build |
| `npm run dev` | starts a local server: open http://localhost:8080/ |
| `npm test` | checks all words, translations, questions, grammar stages and the teacher analysis |
| `npm run build` | rebuilds every `offline.html` after you change a game |

## Put it online with GitHub Pages (free)

1. In the repository `dildenklem.github.io`, delete the old files, then **Add file → Upload files**: drag in everything inside this folder (not the folder itself) and **Commit changes**. Hidden items (`.github`, `.nojekyll`, `.gitignore`) are optional.
2. **Settings → Pages**: *Deploy from a branch*, branch **main**, folder **/ (root)** (already set). Every upload then rebuilds the site.
3. After a minute or two: `https://dil-denklem.github.io/dildenklem.github.io/` (home) and `.../teacher/` (teacher area). For the shorter `https://dil-denklem.github.io/`, rename the repository to `dil-denklem.github.io`.

Do not upload `node_modules` if you ran `npm install`: it is only for your computer.

## What is saved, and where

Students, classes, answers and progress are saved in the browser of the device that runs the games (the smartboard). Nothing is sent anywhere, so progress does not follow a student to another device: use **Teacher area → Data → Download backup** to move it. Use first names only.

The teacher PIN keeps students out of the teacher area. It is stored scrambled on the device and cannot be recovered; it is a classroom lock, not strong security.

## Sounds and credits

17 animals play a real recording from Wikimedia Commons (list in `CREDITS.md`); without internet, the browser voice reads the sound word instead. Animal Safari's animated animals: [Noto Emoji Animation](https://googlefonts.github.io/noto-emoji-animation/) by Google, CC BY 4.0.
