# Archive OCR Review Queue

Rank digitized pages for proofreading using exported OCR word confidence, with the exact low-confidence words and their reading positions.

![Sample run from Archive OCR Review Queue](docs/demo.webp)

## Run

Install Node.js 22 or newer. Run these commands from the repository root.

```sh
node app.mjs sample.json
```

Replace `sample.json` with a JSON file following the same structure. The app prints a JSON report to standard output.

Use words from one OCR export in their original reading order, with confidence on a 0 to 1 scale. Only words below the threshold enter the queue. Page priority is the total shortfall below the threshold divided by the word count. The list highlights where to review the scanned original. Empty pages are listed separately.

## Verify

Run `python check.py` with Python 3.11 or newer after the build step when applicable. The check verifies the bundled scenario and confirms that an invalid input returns an error.
