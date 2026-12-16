# Git and GitHub Collaboration Workflow

This repository uses progressive commits across isolated feature branches merged cleanly into `main` using `--no-ff` merge commits.

## 1. Local Branch Structure

| Branch | Purpose | Merged Into `main` |
| :--- | :--- | :--- |
| `main` | Production-ready baseline and integrated release history | Active primary branch |
| `feature/site-shell-and-home` | Design tokens, external CSS, adaptive navigation JS, photography, and `index.html` | Yes (`--no-ff`) |
| `feature/destinations-directory` | `destinations.html` catalog, search/filter script, and native `<dialog>` field notes | Yes (`--no-ff`) |
| `feature/visit-planner-and-form` | `plan-visit.html` seasonal tabs, responsive table, ETB estimator, and form validation | Yes (`--no-ff`) |
| `feature/about-and-credits` | `about.html` documentation, Member 1–5 table, citations, and resolved `README.md` conflict | Yes (`--no-ff`) |
| `docs/testing-and-report` | Final project report, testing evidence checklist, and GitHub setup guide | Yes (`--no-ff`) |
| `feature/modern-ui-polish` | Modern editorial visual design, Google Fonts, pill geometry, `@starting-style` modal/popover motion, and scroll reveals | Yes (`--no-ff`) |
| `feature/parallax-landing` | Layered parallax hero, Wof Washa mid-page parallax band, and progressive `js/parallax.js` fallback | Yes (`--no-ff`) |
| `feature/modernize-plan-visit` | Modernized `plan-visit.html` sub-hero, scroll progress bar, seasonal grid, route loader, choice cards, stepper, and branded select | Yes (`--no-ff`) |

To inspect the full branch and merge graph locally:

```sh
git log --oneline --graph --decorate --all
```

---

## 2. Merge Conflict Resolution Example

`feature/visit-planner-and-form` and `feature/about-and-credits` both branched from `main` prior to updating `README.md`. After `feature/visit-planner-and-form` merged into `main`, merging `feature/about-and-credits` triggered a content conflict in `README.md`. The conflict was resolved manually by unifying the Implemented Site Structure list for all four pages and committing the merge result.

---

## 3. Pushing to GitHub After Creating the Remote Repository

Once your group creates an empty repository on GitHub (without initializing a second README or `.gitignore` on GitHub):

1. Add the GitHub remote URL:

```sh
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
```

2. Push `main` and all local feature branches to GitHub so commit history and branches appear in the repository:

```sh
git push -u origin --all
```

3. Add all five group members as collaborators in GitHub (**Settings -> Collaborators**).

4. Optional group attribution step before demonstration:
   - Each member clones the repository, checks out a personal branch (for example `docs/member-2-update`), replaces their placeholder name in `about.html` and `docs/PROJECT_REPORT.md` with their real name and student ID, commits using their own Git config (`git config user.name` / `git config user.email`), pushes, and opens a Pull Request to merge into `main`.
   - This gives each member individual GitHub commit and Pull Request history alongside the feature branch architecture.
