# Utkarsh Verma · GitHub profile setup

This is a proposed replacement for the README in **utkarshverma-ai/utkarshverma-ai**. Your existing profile, avatar, assets and contribution-snake workflow have not been changed. Only the pixel portrait is included; do not add the source photograph to this public repository.

## Review and publish

1. Review the separate HTML preview locally. The About lines are styled as commits, not a real Git log. Check the role, location and contact links in `profile/config.json` before publishing. The three activity panels show clearly labeled sample data until the first successful refresh.
2. Clone your existing public profile repo on your own computer (or use a fresh, clean clone). You need Git and Node.js 24 for local tests.

   ```sh
   git clone https://github.com/utkarshverma-ai/utkarshverma-ai.git
   cd utkarshverma-ai
   git switch -c profile-pixel-preview
   ```

3. Extract this ZIP to a separate directory, then copy its contents into that clone. Include the hidden `.github/workflows/profile-cards.yml` and `.gitignore` files. **Merge directories, do not replace the existing .github folder.** If any files other than README.md already exist, compare before replacing them. The original README remains in Git history. Use the existing repo, not a new one.
4. Test and review. Local rendering doesn't require credentials.

   ```sh
   npm ci
   npm test
   npm run build
   git status --short
   git diff -- README.md
   git add README.md SETUP.md package.json package-lock.json .gitignore profile .github/workflows/profile-cards.yml
   git diff --cached --stat
   git commit -m "Build a pixel-art GitHub profile"
   git push -u origin profile-pixel-preview
   ```

5. Open a pull request into `main` and review the rendered README in GitHub's light and dark modes. Merge only when you're happy. The scheduled refresh is designed for the default branch named `main`. The existing snake workflow can remain in the repo; the new README uses a contribution calendar instead of the snake graphic.
6. Open **Actions → Profile cards**. Check the run after merging, or select **Run workflow** manually on `main`. It uses GitHub's built-in token for public data and write access to this repo; no new personal token or third-party service is needed. If the run fails, check that Actions is enabled and that the repo permits the workflow to update `main`. Do not weaken branch protection just to run this workflow. When it succeeds, the three sample labels disappear. The same job runs daily around 04:17 UTC (09:47 IST) and on changes to the generator or profile settings. GitHub may cache images for a short time.

## Maintenance

- Pull the latest `main` before edits. Update the bio, project text, roles and links in `profile/config.json`. Keep four projects, four links, four concise bio entries and 16 stack items to match this layout. The custom pixel alphabet is drawn for UTKARSH; changing the name requires new glyphs in `profile/render.mjs`.
- For a replacement portrait, use `npm run portrait -- /path/to/photo.png 0.15 0.047 0.69`. These numbers control left, top and square crop size. The background detector is designed for the lime backdrop in the supplied image. Commit the shade map only, not your source image.
- `npm run build` writes README.md and paired SVG assets, plus the local-only preview at `profile/preview.html`. The README uses no JavaScript. The separate preview supports a theme switch, pause and a phone layout; GitHub controls how the Markdown itself wraps. Mobile layouts may differ.
- Commits, PRs and issues are GitHub contribution counts over the last 365 UTC calendar days. Repositories, stars and language shares use owned public non-forks. Languages use code size, not skill level. The streak counts consecutive active days and allows today to be empty. The calendar follows GitHub's public contribution visibility.
- JetBrains Mono is distributed under the included SIL Open Font License. The stack and contact icons use Simple Icons. Brand marks belong to their respective owners.
