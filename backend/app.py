from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import os
from io import BytesIO

try:
    from PyPDF2 import PdfReader
except Exception:
    PdfReader = None
try:
    import docx
except Exception:
    docx = None


app = Flask(__name__)
CORS(app)


# CSV schema columns expected (updated to new format)
COLUMN_NAMES = [
    'internship_id',
    'title',
    'company',
    'skills',
    'location',
    'category',
    'stipend',
    'duration',
    'education',
    'description',
]


def load_dataset(csv_path: str) -> pd.DataFrame:
    if not os.path.exists(csv_path):
        return pd.DataFrame(columns=COLUMN_NAMES)
    try:
        return pd.read_csv(csv_path, names=COLUMN_NAMES, header=0)
    except Exception:
        return pd.DataFrame(columns=COLUMN_NAMES)


ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
DEFAULT_DATASET_PATH = os.path.join(ROOT_DIR, 'pm_internships.csv')
DATASET_PATH = os.getenv('INTERNSHIP_DATASET_PATH', DEFAULT_DATASET_PATH)
df = load_dataset(DATASET_PATH)


def preprocess_sets(s):
    if pd.notna(s) and isinstance(s, str):
        return set(x.strip().lower() for x in s.split(','))
    return set()


def score_internship(internship: pd.Series, user: dict):
    loc_match = 1 if str(internship.get('location', '')).strip().lower() == str(user.get('location', '')).strip().lower() else 0

    # Category now replaces sectors; treat category as a single-item set for overlap logic
    intern_sectors = preprocess_sets(internship.get('category', ''))
    user_sectors = set([x.strip().lower() for x in user.get('sectors', [])])
    sector_match_norm = len(user_sectors & intern_sectors) / len(intern_sectors) if intern_sectors else 0

    # Skills column name updated
    intern_skills = preprocess_sets(internship.get('skills', ''))
    user_skills = set([x.strip().lower() for x in user.get('skills', [])])
    skill_match_norm = len(user_skills & intern_skills) / len(intern_skills) if intern_skills else 0

    # Education column name updated
    edu_req = str(internship.get('education', '')).strip().lower()
    edu_match = 1 if str(user.get('education', '')).strip().lower() in edu_req else 0

    # Preserve priority logic/weights
    score = (0.45 * loc_match) + (0.35 * sector_match_norm) + (0.15 * skill_match_norm) + (0.05 * edu_match)
    return score, loc_match


def recommend_internships(user: dict, frame: pd.DataFrame, top_k_local: int = 5, top_k_overall: int = 10):
    scores = []
    for _, internship in frame.iterrows():
        score, loc_match = score_internship(internship, user)
        scores.append((
            internship.get('internship_id'),
            internship.get('title'),
            internship.get('location'),
            float(score),
            int(loc_match),
            internship.get('skills', ''),
            internship.get('description', ''),
            internship.get('category', ''),
        ))

    local_recs = [s for s in scores if s[4] == 1]
    overall_recs = scores

    local_sorted = sorted(local_recs, key=lambda x: x[3], reverse=True)[:top_k_local]
    overall_sorted = sorted(overall_recs, key=lambda x: x[3], reverse=True)[:top_k_overall]

    def to_obj(t):
        skills_list = [x.strip() for x in str(t[5]).split(',') if x.strip()] if t[5] else []
        return {
            'id': t[0],
            'title': t[1],
            'location': t[2],
            'matchScore': round(t[3] * 100),
            'skills': skills_list,
            'description': t[6] or '',
            'category': (str(t[7]).split(',')[0].strip() if t[7] else '') or 'Technology',
            # Use dataset values when available from main frame (fallbacks in list endpoints)
            'company': str(frame.loc[frame['internship_id'] == t[0]].iloc[0].get('company', 'Company')) if 'company' in frame.columns and not frame.empty else 'Company',
            'stipend': int(frame.loc[frame['internship_id'] == t[0]].iloc[0].get('stipend', 0)) if 'stipend' in frame.columns and not frame.empty else 0,
            'duration': str(frame.loc[frame['internship_id'] == t[0]].iloc[0].get('duration', '3 months')) if 'duration' in frame.columns and not frame.empty else '3 months',
        }

    return [to_obj(x) for x in local_sorted], [to_obj(x) for x in overall_sorted]


def extract_profile_from_text(text: str) -> dict:
    text_lc = text.lower() if text else ''
    skills_vocab = [
        'javascript','react','node.js','mongodb','python','java','html','css','express',
        'machine learning','ai','data analysis','sql','nosql','aws','docker','kubernetes',
        'git','rest api','project management','analytical thinking','communication','leadership'
    ]
    locations = ['delhi','bangalore','hyderabad','jaipur','mumbai','chennai','pune','kolkata','ahmedabad','gurgaon','noida','remote']
    degrees = ['bachelor','master','phd','b.tech','m.tech','b.e.','m.e.','bsc','msc','ba','ma','mbbs','bca','mca']

    skills = [s for s in skills_vocab if s in text_lc]
    location = next((c for c in locations if c in text_lc), 'remote')
    import re
    exp = 0
    for pat in [r'(\d+)\s*(years?|yrs?)', r'experience.*?(\d+)', r'(\d+)\+?\s*years?']:
        m = re.search(pat, text_lc)
        if m:
            try:
                exp = int(m.group(1))
                break
            except Exception:
                pass
    education = next((d for d in degrees if d in text_lc), 'bachelor')
    return {
        'skills': skills,
        'location': location,
        'experience': exp,
        'education': education,
    }


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'dataset_loaded': not df.empty, 'rows': int(len(df))})


@app.route('/api/upload-resume', methods=['POST'])
def upload_resume():
    if 'file' not in request.files:
        return jsonify({'error': 'file field is required'}), 400
    f = request.files['file']
    try:
        filename = (f.filename or '').lower()
        content = f.read()
        text = ''
        if filename.endswith('.pdf') and PdfReader is not None:
            try:
                reader = PdfReader(BytesIO(content))
                for page in reader.pages:
                    text += (page.extract_text() or '') + '\n'
            except Exception:
                text = ''
        elif (filename.endswith('.docx') or filename.endswith('.doc')) and docx is not None:
            try:
                document = docx.Document(BytesIO(content))
                text = '\n'.join([p.text for p in document.paragraphs])
            except Exception:
                text = ''
        else:
            # Fallback: treat as plain text
            try:
                text = content.decode('utf-8', errors='ignore')
            except Exception:
                text = ''
    except Exception:
        text = ''

    profile = extract_profile_from_text(text)
    return jsonify(profile)


@app.route('/api/recommend', methods=['POST'])
def recommend():
    data = request.get_json(force=True, silent=True) or {}
    user = {
        'location': data.get('location', ''),
        'skills': data.get('skills', []),
        'sectors': data.get('sectors', []),
        'education': data.get('education', ''),
    }

    if df.empty:
        return jsonify({'local': [], 'overall': [], 'message': 'dataset not loaded'}), 200

    local_recs, overall_recs = recommend_internships(user, df)
    return jsonify({'local': local_recs, 'overall': overall_recs})


@app.route('/api/internships', methods=['GET'])
def list_internships():
    if df.empty:
        return jsonify([])

    def to_obj_row(row: pd.Series):
        skills_list = [x.strip() for x in str(row.get('skills', '')).split(',') if x.strip()]
        category = (str(row.get('category', '')).split(',')[0].strip() if row.get('category', '') else '') or 'Technology'
        return {
            'id': row.get('internship_id'),
            'title': row.get('title'),
            'location': row.get('location'),
            'matchScore': None,
            'skills': skills_list,
            'description': row.get('description', '') or '',
            'category': category,
            'company': row.get('company', 'Company') or 'Company',
            'stipend': int(row.get('stipend', 0)) if str(row.get('stipend', '')).strip() != '' else 0,
            'duration': row.get('duration', '3 months') or '3 months',
        }

    internships = [to_obj_row(row) for _, row in df.iterrows()]
    return jsonify(internships)


@app.route('/api/internships/<id>', methods=['GET'])
def get_internship(id):
    if df.empty:
        return jsonify({'error': 'not found'}), 404
    match = df[df['internship_id'].astype(str) == str(id)]
    if match.empty:
        return jsonify({'error': 'not found'}), 404
    row = match.iloc[0]
    skills_list = [x.strip() for x in str(row.get('skills', '')).split(',') if x.strip()]
    category = (str(row.get('category', '')).split(',')[0].strip() if row.get('category', '') else '') or 'Technology'
    obj = {
        'id': row.get('internship_id'),
        'title': row.get('title'),
        'location': row.get('location'),
        'matchScore': None,
        'skills': skills_list,
        'description': row.get('description', '') or '',
        'category': category,
        'company': row.get('company', 'Company') or 'Company',
        'stipend': int(row.get('stipend', 0)) if str(row.get('stipend', '')).strip() != '' else 0,
        'duration': row.get('duration', '3 months') or '3 months',
    }
    return jsonify(obj)


@app.route('/api/internships/<id>/apply', methods=['POST'])
def apply_internship(id):
    payload = request.get_json(force=True, silent=True) or {}
    return jsonify({'status': 'received', 'internshipId': id, 'application': payload}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)


