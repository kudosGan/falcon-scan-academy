# Falcon Scan Academy

The tutorial website for [Falcon Scan](https://github.com/kudosGan/FalconScan-Automation-AI-Security-Analyzer): practical lessons for IT beginners.

All 15 chapters are written. Each ends with a 3-question quiz; passing it earns a badge, and all 15 badges unlock a certificate of
completion. Progress and the certificate name are kept only in the learner's browser (localStorage). This records self-paced completion: identity
and results are not verified, and it is not an accredited or professional certification. Do not add anything that suggests it can be checked.

## See it on your computer

Needs Node 22 or later.

    npm install
    npm run dev          # http://localhost:5300, updates as you edit

`npm run build` type-checks and builds the website into `dist/`.

## What is where

It is a React + TypeScript site built with Vite. Each component and page has its `.css` file beside its `.tsx` file.

| Folder or file | What it is |
|---|---|
| `src/data/chapters.ts` | The chapter list. Set `ready` to show a chapter; add a `video` id when there is a video |
| `src/lessons/` | One `.tsx` file per lesson, listed in `index.ts` |
| `src/data/quizzes.ts` | The quiz for each lesson. Update it when a lesson changes |
| `src/lib/awards.ts`, `src/lib/progress.ts` | Draws badges and the certificate; keeps progress in the browser |
| `src/components/` | The building blocks: menu, search, tip and warning boxes, figures, tables, questions |
| `src/pages/` | Home, lesson and "not found" pages |
| `public/img/`, `public/practice/` | Screenshots, and made-up practice files. Every credential in them is fake |
| `features.json` | Which app files each lesson describes, and the results the practice files should give |
| `tools/` | Check, practice-file and screenshot scripts |

## When Falcon Scan changes

    "../Automation Scan/backend/.venv/Scripts/python" tools/check.py --app "../Automation Scan"

1. Read each lesson the check lists, and correct it.
2. If screens changed, retake the pictures: `node tools/screenshots.mjs` (it uses a temporary demo copy of the app). The questionnaire chapter's pictures come from `node tools/questionnaire-screenshots.mjs "<empty folder>"`; copy its `q-*.png` files into `public/img`.
3. Look through the pictures, then read the changed pages with `npm run dev`.
4. Record the review: run the check again with `--reviewed`, then once more without it.

The check notices changed files. It cannot tell whether the words are still right; a person has to read them.

## Videos

Videos are optional and none are included yet. Put the 11-character YouTube id in a chapter's `video` value in `src/data/chapters.ts`.
While it is empty, the lesson shows nothing in its place.

## Rules for content

This repository and website are public. Use only made-up data and fake credentials. No real company names, addresses, screenshots or exports.
Do not claim a feature works until it has been tried. Say what Falcon Scan does not check.

## Publishing

A push to `main` builds the site and publishes it with GitHub Pages. Turn this on once: **Settings > Pages > Source: GitHub Actions**.
