# DIL & DENKLEM

English games for young learners (2nd to 6th grade).

| Folder | Game |
|---|---|
| `animal-safari-quiz/` | Animal Safari Quiz: pets, farm and wild animals, with a class mode and a leaderboard |

Each game is a single `index.html` file. Nothing to install, no server, no account needed to play.

## Put it online with GitHub Pages (free)

1. On github.com, create a new repository. GitHub does not allow spaces or `&` in repository names, so call it **`dil-denklem`**. Make it **Public**.
2. In the new repository, click **Add file → Upload files** and drag in everything from this folder: `index.html`, `README.md`, `.nojekyll` and the `animal-safari-quiz` folder. Click **Commit changes**.
   - `.nojekyll` is a hidden file. If your computer hides it, you can skip it; the site still works.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two, the site is live at:
   - Home page: `https://YOUR-USERNAME.github.io/dil-denklem/`
   - The quiz: `https://YOUR-USERNAME.github.io/dil-denklem/animal-safari-quiz/`

To update a game later, upload the new `index.html` into its folder (same name) and commit. The site updates by itself in a minute or two.

## Animal Safari Quiz: class mode

- **🎓 Class in session**: choose the class, the number of questions per student (5, 10, 15 or 20) and type the students' names.
- **Names from your phone**: open the quiz on your phone, add the names, tap **Copy link**, send it to the classroom computer (WhatsApp, email) and open it there. The names and settings load by themselves.
- **🎯 Next student**: picks a random student who has not played yet. The student presses **Ready!** to start.
- **🏆 Leaderboard**: ranks students by correct answers, then fast answers, then best streak.
- **End class**: clears the names and the leaderboard.

The leaderboard is saved in the browser of the device running the game (the classroom computer). It stays there until you press **End class**, even if the page is closed. It is not sent anywhere.
