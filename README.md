# AI Workout Generator

An AI-powered workout plan generator that uses Google Gemini to create personalized training programs. Enter your fitness level, goals, and available equipment — get a complete workout plan in seconds.

**Live Demo:** [https://devanshkalra-ai.github.io/ai-workout-generator/](https://devanshkalra-ai.github.io/ai-workout-generator/)

## Features

- **AI-Powered** — Uses Google Gemini (free tier) to generate personalized, safe workout plans tailored to your profile
- **Smart Customization** — Accounts for fitness level, goals, equipment, session duration, injuries, and preferences
- **3 View Modes** — Weekly View (detailed tables), Daily Cards (visual), Compact List (quick reference)
- **Dark / Light Theme** — Toggle between themes with one click
- **PDF Export** — Download your workout plan as a polished PDF
- **Privacy-First** — Your API key stays in localStorage and is never sent anywhere except Google's API
- **Responsive** — Works on desktop, tablet, and mobile
- **No Backend** — Runs entirely in the browser, hosted on GitHub Pages

## How to Use

1. Get a free [Gemini API key](https://aistudio.google.com/app/apikey)
2. Open the app and paste your API key
3. Fill in your profile: fitness level, goals, equipment, schedule
4. Add any injuries or notes for safety
5. Click **Generate Workout Plan**
6. Switch between view modes and download as PDF

## Tech Stack

- HTML / CSS / JavaScript (no frameworks)
- Google Gemini API (client-side)
- html2pdf.js for PDF generation
- GitHub Pages for hosting

## License

This project is licensed under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). You may view and share it with attribution, but you may not modify it or use it commercially.
