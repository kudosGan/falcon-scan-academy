# Falcon Scan Academy

The tutorial website for [Falcon Scan](https://github.com/kudosGan/FalconScan-Automation-AI-Security-Analyzer): practical lessons for IT beginners.

Chapters 1 to 5 are written. Chapters 6 to 13 are listed on the site as coming soon.

## See it on your computer

    python tools/build.py

Then open `site/index.html` in a browser.

## What is where

| Folder or file | What it is |
|---|---|
| `site.json` | The chapter list. Set `ready` to show a chapter; add a `video` id when there is a video |
| `lessons/` | One HTML file per chapter |
| `assets/` | Style, script and screenshots |
| `practice/` | Made-up practice files. Every credential in them is fake |
| `features.json` | Which app files each lesson describes, and the results the practice files should give |
| `tools/` | Build, check, practice-file and screenshot scripts |

## When Falcon Scan changes

    "../Automation Scan/backend/.venv/Scripts/python" tools/check.py --app "../Automation Scan"

1. Read each lesson the check lists, and correct it.
2. If screens changed, retake the pictures: `node tools/screenshots.mjs` (it uses a temporary demo copy of the app).
3. Look through the pictures, then build and read the changed pages.
4. Record the review: run the check again with `--reviewed`, then once more without it.

The check notices changed files. It cannot tell whether the words are still right; a person has to read them.

## Videos

Videos are optional and none are included yet. Put the 11-character YouTube id in a chapter's `video` field in `site.json`.
While it is empty, the lesson shows nothing in its place.

## Rules for content

This repository and website are public. Use only made-up data and fake credentials. No real company names, addresses, screenshots or exports.
Do not claim a feature works until it has been tried. Say what Falcon Scan does not check.

## Publishing

A push to `main` builds the site and publishes it with GitHub Pages. Turn this on once: **Settings > Pages > Source: GitHub Actions**.
