# Readify

Readify is a lightweight, offline-capable static web application for discovering books, tracking reading progress, getting recommendations, and enjoying mixable ambient reading soundscapes.

## Features

- **Reading Themes**: Switch seamlessly between **Paper Light**, **Warm Sepia**, and **Night Dark** themes from the header on any page.
- **Home (`index.html`)**: Editorial hero with rotating literary quotes, Featured Book of the Day (linked to its details), live **Reading Snapshot** counters, newsletter signup, and quick links to all four tools.
- **Book Explorer (`explorer.html`)**: Browse 20 curated titles with `2:3` cover art, live search, clickable genre filter chips, sorting (title, author, rating, length), bookmarking to your reading list, and a rich details modal where you can write your own star-rated reviews.
- **Progress Tracker (`tracker.html`)**: Catalog autocomplete with automatic page-count fill, completion percentage and target finish date estimator, inline page updates (`+10p`, `+25p`, or exact page), and one-click **Mark Complete** with undo toasts.
- **Recommender (`recommender.html`)**: Random picks filtered by genre and length with cover preview, synopsis, direct links to track or inspect details, and a thumbnail reading list.
- **Reading Flow Studio (`flow.html`)**: Layer up to 5 real-time Web Audio API ambient soundscapes (Rain, Forest, Fireplace, Ocean Waves, Café Hum) with per-tile and master volume controls, a **Reading Focus Timer** (`15` / `25` / `45` / `60` min) with completion chime, custom audio upload, and a completed-books log.
- **Feedback & FAQ (`feedback.html`)**: Client-side validated feedback form and accessible FAQ accordion.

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
