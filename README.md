# React Deploy

A React 17 résumé and portfolio website built with Create React App. The source code is on the `master` branch; the generated website is published to the `gh-pages` branch.

The configured project website is [https://firdausaziz93.github.io/React-Deploy/](https://firdausaziz93.github.io/React-Deploy/). The root URL `https://firdausaziz93.github.io/` is a different Pages address and currently returns 404.

## Run locally

Install Node.js (which includes npm), then clone the repository and switch to its source branch:

```bash
git clone https://github.com/firdausaziz93/React-Deploy.git
cd React-Deploy
git switch -c master --track origin/master
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000). The development server reloads when you save source changes. In an existing clone, switch to `master` with `git switch master`; run `npm ci` once, and again if dependencies change.

## Project structure

- `src/App.js` assembles the profile, header, résumé/editor pages, and footer. `/` displays the résumé; `/form` opens the résumé editor.
- `src/components/` contains reusable page elements such as the profile, header, footer, and timeline.
- `src/pages/` contains the résumé and portfolio pages.
- `src/utils/resumeData.js` holds the résumé, profile, social-link, and portfolio content.
- `src/assets/images/` and `src/files/` hold images and source documents used by the app.
- `public/` contains static files copied into the production build.

## Edit résumé details

The résumé is public, but the **Form** tab is hidden from signed-out visitors by default. To edit, open [the local admin link](http://localhost:3000/React-Deploy/?admin=1) or [the deployed admin link](https://firdausaziz93.github.io/React-Deploy/?admin=1), select **Form**, and sign in as the owner via the email magic link. After signing in, **Form** remains visible for the session. Edit the draft and select **Save to Supabase**. Changes are visible to all visitors after a successful save. Changes to the app itself still require redeployment.

The admin link only reveals the navigation; it is not a password. Supabase authentication and the owner-only RLS policies are what prevent unauthorized writes.

To migrate previous browser-only edits, open **Form** in the same browser and origin where you made them, sign in, and select **Import browser data**, then **Save to Supabase**. Import only changes the draft and never deletes the browser copy. If Supabase already contains a résumé, importing and saving replaces it; check the draft first. Local and deployed websites have separate browser storage.

### Supabase setup

1. In Supabase Authentication, create the owner's user, copy its UUID, and enable email magic-link login. Turn off public signups if not needed; the application sends links only to existing users.
2. In Authentication URL Configuration, allow `http://localhost:3000/React-Deploy/` and `https://firdausaziz93.github.io/React-Deploy/` as redirect URLs. Open the link in the same browser used to request it.
3. If `public.resume` does not already exist, replace `OWNER_AUTH_USER_UID` in a copy of [`supabase/setup.sql`](supabase/setup.sql) with the owner's UUID, then run it in the Supabase SQL Editor. If the table already exists, inspect its schema and RLS policies rather than running this script blindly. Public read and owner-only insert/update must both be enforced in Supabase; hiding the editor is not security. Only store details intended to be public.
4. Create `.env.local` in the project root (it is Git-ignored):

   ```dotenv
   REACT_APP_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   REACT_APP_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```

   Find these values in the Supabase project's Connect/API settings. Use a publishable key, never a secret or `service_role` key. Create React App embeds `REACT_APP_` values in the public build; they are not secrets. Restart the development server after changing them.
5. Once the owner signs in, save the initial draft or import existing browser data. Verify signed-out visitors can read the row and cannot insert or update it, and that only the owner can save.

Profile image and CV fields accept URLs or public paths, not file uploads. If those files should be shared, use publicly accessible, stable URLs; a local-only path will not work for other visitors.

## Publish changes to GitHub Pages

Make and test your edits locally first. Then, from the source branch, commit and push your changes and publish:

```bash
git add .
git commit -m "Describe your changes"
git push origin master
npm run deploy
```

The `deploy` script runs `predeploy` first, which builds the app with `npm run build`, then publishes the `build/` directory to the `gh-pages` branch. You need permission to push to the GitHub repository. Once the publish finishes, allow a short time for GitHub Pages to update, then check the project website above.

Build and deploy from an environment with both Supabase variables configured: `.env.local` is not committed, so each machine or CI deployment must provide them. The publishable key will be visible to website visitors.

In the repository's **Settings → Pages**, the publishing source should be the `gh-pages` branch and its root (`/`) folder. The `homepage` setting in `package.json` sets the `/React-Deploy/` base path used by the build; keep it in sync if the site is moved to a different URL.

## Other useful commands

```bash
npm test          # Run the test runner
npm run build     # Build production files locally into build/
```

`build/` is generated output and is ignored by Git. Publish it with `npm run deploy` rather than committing the build folder to `master`.
