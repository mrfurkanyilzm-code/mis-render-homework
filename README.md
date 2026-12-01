# Chatbot-Supported Interactive CV / Resume

An interactive, responsive CV/Resume web application backed by **Google Gemini** (via Google AI Studio) and ready to deploy on **Render**.

## Features
- **Single-Source-of-Truth Resume (`data/resume.json`):** Both the web CV layout and the AI assistant's knowledge base read from the same JSON file.
- **Grounded Gemini Chatbot (`POST /api/chat`):** Answers visitor/recruiter questions strictly from the CV data, supports multi-turn follow-ups, and includes suggested prompt chips.
- **Server-Side API Key Security:** `GEMINI_API_KEY` stays strictly on the Node.js/Express backend with input validation and IP-based rate limiting.
- **Responsive + Print-to-PDF:** Desktop side-by-side layout, mobile chat drawer, light/dark theme toggle, and clean `@media print` styling.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (`.env` or `mis-render-homework.env`):
   ```env
   GEMINI_API_KEY=your_google_ai_studio_api_key
   GEMINI_MODEL=gemini-3.8-flash
   PORT=3000
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000`.

## Customizing Your CV
Edit `data/resume.json` to update your name, summary, education, experience, projects, skills, certifications, languages, and suggested chatbot prompts.

## Deployment on Render
This repository includes a `render.yaml` Blueprint:
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Required Environment Variable:** `GEMINI_API_KEY`
