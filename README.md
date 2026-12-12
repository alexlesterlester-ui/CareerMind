# CareerMind — ML & NLP Career Matching Web App (by ALEX)

Built with **Python, Flask, Machine Learning (TF-IDF + Cosine Similarity), NLP, HTML, CSS, and Vanilla JavaScript**.

## Project Structure

- `app.py` — Flask web server & REST API (`/`, `/api/match-profile`, `/api/analyze-upload`, `/api/health`)
- `ml_model.py` — Python ML & NLP engine (text preprocessing, stopword filtering, synonym normalization, PDF/DOCX text extraction, TF-IDF vectorization & Cosine Similarity ranking across 20 posted jobs)
- `templates/index.html` — Pure HTML5 frontend template
- `static/css/style.css` — CareerMind cream & coral theme styles and CSS animations
- `static/js/app.js` — Pure Vanilla JavaScript (scroll choreography, 9-step resume builder, A4 resume sheet, uploaded resume preview, and live ML job matching)
- `requirements.txt` — Python dependencies

## Run with Python & Flask

```bash
pip install -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.
