# Potential Lab

A modern dark-mode web app for personal development through visual feedback.

## What is included

- Bold landing page with a hero section and CTA
- Drag-and-drop image upload with instant preview
- AI portrait gate that checks for **one clear human face before scoring**
- AI-powered analysis using ChatGPT with OCR and face attractiveness scoring
- Demo AI result flow with a score out of 10
- Feedback cards for lighting, style read, posture coaching, and confidence coaching
- Improvement tips section
- Local dashboard with score history and trend chart
- Dark, minimal, orange-accent UI with smooth animations

## Run locally

The cleanest option is to serve the files with a small local web server:

```bash
cd potential-lab-app
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

You can also open `index.html` directly, but a local server is more reliable.

## Portrait-only guardrail

This version adds a browser-side face detector before any score is shown.

That means:

- watches, cars, products, and random objects should not get scored anymore
- group photos are blocked
- portraits with a face that is too small are blocked
- the user sees an inline status card explaining why the score is locked or ready

The face check is powered in-browser through MediaPipe Tasks loaded from a CDN.
So the first load needs an internet connection.

## Important note about the analyzer

This project now includes **real AI analysis** using OpenAI's ChatGPT with vision capabilities for portrait quality scoring and personalized attractiveness advice.

To use it:

1. Get an OpenAI API key from https://platform.openai.com/api-keys
2. Replace `YOUR_OPENAI_API_KEY_HERE` in `app.js` with your actual API key
3. Note: For production, move API calls to a backend server to keep the key secure

The AI analyzes the face and provides a score from 1-10 based on overall quality and presentation. It also provides a detailed justification for the score and 4-5 personalized tips on improving appearance in photos.

## Swap in a different backend (optional)

The app now uses OpenAI's API by default. If you want to use a different backend, replace the `analyzeWithAI()` and `runAnalysis()` functions in `app.js` with requests to your API.

## Files

- `index.html` - app structure
- `styles.css` - full visual system and animations
- `app.js` - upload handling, portrait validation, AI analysis, dashboard logic
