# CCAR-P Architect Mind Map

An offline-friendly bilingual study aid for the 39 CCAR-P principles.

## Run

### macOS: double-click launcher

Open this folder and double-click `start.command`.

macOS may show a security warning the first time:

1. Open **System Settings → Privacy & Security**.
2. Choose **Open Anyway**.
3. Confirm in the dialog.

The launcher will start the local server at port `4173`, open the app in the browser, and reuse an already-running server when available.

### Terminal

```bash
cd /Users/khanhlv6/WorkSpace_Tool/claude_pro_cer
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Features

- Visual mind map with the seven exam domains.
- Hybrid domain view: logic map for the reasoning flow plus detail cards.
- All 39 principles in English and Vietnamese.
- One original bilingual scenario question for each principle, with answer feedback and explanation.
- A separate Mock Test mode that shuffles the 39 original questions, tracks answers, and shows the score and answer review after submission.
- Full principle descriptions, search and domain filtering.
- Next-principle navigation.
- Progress saved locally in the browser.
- No account or backend required.

## Data and source

The principle titles and descriptions are extracted from the public Practica CCAR-P knowledge page:

<https://certprep.practica.asia/ccar-p/knowledge>

The Mock Test uses the original questions in `data/practice.json`. The following external practice pages are linked as further references; their question text is not reproduced in this study aid:

- <https://www.timolabs.dev/assets/pdf/ccar-p-practice-test.pdf>
- <https://camnangai.com/trac-nghiem/claude-solution-design>

This app is an independent study aid. It is not affiliated with, endorsed by, or sponsored by Anthropic. Verify the current blueprint and exam policies through the Anthropic Partner Academy.
