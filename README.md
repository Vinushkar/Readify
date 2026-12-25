# Readify

Readify is a lightweight, offline-capable static web application for discovering books, tracking reading progress, getting recommendations, and enjoying ambient reading soundscapes.

## Features

- **Home (`index.html`)**: Rotating literary quotes, daily featured author, and newsletter signup stored in `localStorage`.
- **Book Explorer (`explorer.html`)**: Browse 20 curated titles with live search, genre filtering, sorting, and a details modal (synopsis, sequels/prequels, and reviews).
- **Progress Tracker (`tracker.html`)**: Calculate completion percentage and estimated days left based on reading speed, with saved entries in `localStorage`.
- **Recommender (`recommender.html`)**: Pick random books filtered by genre and length, and save favorites to a personal reading list.
- **Reading Flow (`flow.html`)**: Real-time Web Audio API ambient sound generator (Rain, Forest, Fireplace, Ocean Waves, Café), custom audio file upload, and a completed-books list.
- **Feedback (`feedback.html`)**: Client-side validated feedback form and FAQ accordion.

## Running Locally

Because Readify uses a service worker, serve the folder over HTTP rather than opening files directly via `file://`:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploying to GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/static.yml` that deploys the `main` branch automatically:

1. Push your changes to `main`.
2. In your GitHub repository settings, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Wait for the **Deploy static content to Pages** workflow to finish and open the published URL.
