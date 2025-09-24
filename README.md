## Internship Recommender – Frontend + Backend

A simple full-stack app to browse internships, upload a resume for profile extraction, and get recommendations.

### Project Structure
- `backend/` Flask API (CSV-driven)
- `src/` React frontend (Vite)

### Requirements
- Node.js 18+
- Python 3.10+

### Backend Setup
1. Create and activate a Python env (recommended).
2. Install dependencies:
   - `python -m pip install flask flask-cors pandas PyPDF2 python-docx`
3. CSV dataset
   - Default path: project root `pm_internships.csv`
   - Override via env var `INTERNSHIP_DATASET_PATH`.
   - Expected headers (tab or comma separated):
     - `internship_id, title, company, skills, location, category, stipend, duration, education, description`
4. Run the API:
   - `python backend/app.py`
   - Server: `http://localhost:5000`

### Frontend Setup
1. Install deps: `npm install`
2. Start dev server: `npm run dev`
3. The frontend expects the API at `http://localhost:5000/api` (configured in `src/services/api.js`).

### Key Endpoints
- `GET /api/health` – service and dataset status
- `POST /api/upload-resume` – form-data `file` (pdf/docx/txt); extracts profile
- `POST /api/recommend` – body `{ location, skills[], sectors[], education }`; returns `{ local, overall }`
- `GET /api/internships` – list all internships
- `GET /api/internships/:id` – internship details
- `POST /api/internships/:id/apply` – stub endpoint, echoes payload

### Notes on Recommendation Logic
- Priority weights preserved:
  - 45% location match
  - 35% category overlap (category treated as set)
  - 15% skill overlap
  - 5% education match

### Common Issues
- Upload failing with `ERR_CONNECTION_REFUSED`:
  - Ensure backend is running at `http://localhost:5000`.
  - Check that no other process is using port 5000.
- No internships visible in browse page:
  - Ensure CSV exists and matches schema above.
  - Slider for stipend uses dynamic max from data; try clearing filters.
  - Check browser console for network errors to `/api/internships`.

### CSV Tips
- `skills` can be comma-separated; spaces are trimmed.
- `category` can be a single value or comma-separated; first value is used for display.
- `stipend` should be numeric (non-numeric values become 0).

### Scripts
- Backend: `python backend/app.py`
- Frontend: `npm run dev`

### License
Internal/educational use.


