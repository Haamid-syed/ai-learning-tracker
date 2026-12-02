# AI Learning Tracker

A private, local-first web application designed to track a 70-day sprint through machine learning fundamentals and modern LLM engineering.

## Features
- **Overview Dashboard:** Track current sprint day, active blocks, progress ruler, weekly focus chart, and recent learning activity.
- **Curriculum Roadmap:** Explore a 9-block curriculum from PyTorch & ML mechanics to Transformers, inference, post-training, RAG, and capstone projects.
- **Resource Library:** Searchable and filterable index of 84+ resources and topic clusters.
- **Learning Journal:** Log study sessions with time, block, and notes, complete with an optional write-up scratchpad.
- **Review & Mistakes Log:** Track what broke, debugging notes, and experiment metrics with sparklines.
- **Milestones:** Checkpoints for portfolio readiness and outreach deliverables.

## Tech Stack
- Plain HTML5, CSS3 (with editorial styling, Paper & Dusk themes, and Fraunces / Geist typography), and Vanilla JavaScript.
- Local persistence via browser `localStorage`.
- No build steps or heavy framework dependencies.

## Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Haamid-syed/ai-learning-tracker.git
   cd ai-learning-tracker
   ```

2. Start the local server:
   ```bash
   python3 server.py
   ```

3. Open [http://127.0.0.1:4173](http://127.0.0.1:4173) in your browser.

## Project Structure
- `index.html` — Overview dashboard
- `roadmap.html` — Curriculum roadmap & topic maps
- `resources.html` — Resources and topic search
- `journal.html` — Journal logs & scratchpad
- `review.html` — Mistakes log & experiment metrics
- `milestones.html` — Sprint checkpoints
- `app.js` — Shared state, shell rendering, storage, and UI logic
- `curriculum.js` — Blocks, topic clusters, and resource metadata
- `styles.css` — Editorial design system and themes
- `server.py` — No-cache local development server
