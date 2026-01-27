# Deployment Guide

## GitHub Pages Deployment

This template comes with a built-in GitHub Actions workflow (`.github/workflows/deploy.yml`) to automatically deploy your application to GitHub Pages.

### Prerequisites

To ensure the deployment works correctly, you need to configure your repository settings on GitHub:

1.  **Go to your repository on GitHub.**
2.  Navigate to **Settings** > **Pages**.
3.  Under **Build and deployment**:
    *   Set **Source** to **GitHub Actions**.
4.  (Optional but Recommended) If you encounter "Environment protection rules" errors:
    *   Navigate to **Settings** > **Environments**.
    *   Click on **github-pages** (this environment is created automatically after the first workflow run attempt).
    *   In **Deployment branches and tags**, ensure that your main branch (usually `main` or `master`) is included in the **Selected branches**.
    *   Alternatively, you can remove the specific branch protection rule if you want to allow deployment from any branch, but restricting to `main` is a best practice.

### How it works

The workflow is defined in `.github/workflows/deploy.yml`. It triggers on:
*   Pushes to the `main` branch.
*   Manual trigger via the "Run workflow" button in the Actions tab.

The workflow performs the following steps:
1.  Checks out the code.
2.  Installs dependencies (using `pnpm`).
3.  Builds the project (generating files in `dist/`).
4.  Uploads the build artifact.
5.  Deploys the artifact to GitHub Pages.

### Custom Domain

If you want to use a custom domain:
1.  Configure the custom domain in **Settings** > **Pages**.
2.  Update the `vite.config.ts` `base` configuration if necessary (usually unnecessary if serving from root).
3.  Ensure your DNS settings are correct.

## Other Platforms

You can deploy this React application to any static hosting service.

### Vercel

1.  Install Vercel CLI: `npm i -g vercel`
2.  Run `vercel` in the project root.
3.  Follow the prompts.

### Netlify

1.  Drag and drop the `dist` folder to Netlify Drop.
2.  Or connect your GitHub repository to Netlify and configure the build settings:
    *   **Build command:** `pnpm build`
    *   **Publish directory:** `dist`
