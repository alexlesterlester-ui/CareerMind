
from __future__ import annotations

import io
import re
from pathlib import Path
from typing import Any

import easyocr
import fitz
import joblib
import numpy as np
from PIL import Image
from docx import Document


# =========================================================
# CAREERMIND - CONFIGURATION
# =========================================================

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "resume_role_classifier.pkl"
VECTORIZER_PATH = MODEL_DIR / "tfidf_vectorizer.pkl"
FEATURES_PATH = MODEL_DIR / "feature_columns.pkl"


# =========================================================
# TEXT PREPROCESSING
# Keep identical to the ML training preprocessing
# =========================================================

def clean_text(text: Any) -> str:
    text = str(text or "").lower()
    text = re.sub(r"http\S+|www\S+", "", text)
    text = re.sub(r"[^a-zA-Z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


# =========================================================
# SKILL DATABASE
# =========================================================

SKILLS = [
    "Python", "SQL", "Excel", "Power BI", "Tableau",
    "Pandas", "NumPy", "Matplotlib", "Plotly",
    "Machine Learning", "Deep Learning", "Scikit-learn",
    "NLP", "R", "HTML", "CSS", "JavaScript",
    "Bootstrap", "Flask", "MySQL", "Java", "C",
    "C++", "Statistics", "Data Analysis",
    "Data Visualization", "TensorFlow", "PyTorch",
    "Git", "GitHub", "MongoDB", "PostgreSQL",
    "Communication", "Problem Solving"
]


# =========================================================
# CAREER ROLE PROFILES
# These are career recommendations, not verified vacancies.
# =========================================================

ROLE_PROFILES = [
    {
        "id": "data-analyst",
        "title": "Data Analyst",
        "roleCategory": "Data & Analytics",
        "requiredSkills": [
            "Python", "SQL", "Excel", "Power BI",
            "Pandas", "Data Visualization", "Statistics"
        ],
        "educationKeywords": ["BCA", "BSc", "Bachelor", "Statistics"],
        "summary": "Analyze datasets, prepare reports, build dashboards and communicate useful business insights.",
        "experienceLabel": "Fresher / Entry Level",
        "workMode": "Any"
    },
    {
        "id": "data-scientist",
        "title": "Data Scientist",
        "roleCategory": "Data Science",
        "requiredSkills": [
            "Python", "SQL", "Pandas", "NumPy",
            "Machine Learning", "Statistics", "Scikit-learn"
        ],
        "educationKeywords": ["BCA", "BSc", "BTech", "Bachelor", "Master"],
        "summary": "Use statistics, programming and machine learning to explore data and build predictive models.",
        "experienceLabel": "Fresher / Entry Level",
        "workMode": "Any"
    },
    {
        "id": "ml-engineer",
        "title": "ML Engineer",
        "roleCategory": "Machine Learning",
        "requiredSkills": [
            "Python", "Machine Learning", "Scikit-learn",
            "TensorFlow", "PyTorch", "Git"
        ],
        "educationKeywords": ["BTech", "BCA", "Computer Science", "Bachelor"],
        "summary": "Develop, evaluate and integrate machine learning models into software applications.",
        "experienceLabel": "Fresher / Entry Level",
        "workMode": "Any"
    },
    {
        "id": "python-developer",
        "title": "Python Developer",
        "roleCategory": "Software Development",
        "requiredSkills": [
            "Python", "Flask", "SQL", "MySQL", "Git", "REST API"
        ],
        "educationKeywords": ["BCA", "BTech", "MCA", "Computer Science"],
        "summary": "Build Python applications, backend services and database-connected software.",
        "experienceLabel": "Fresher / Entry Level",
        "workMode": "Any"
    },
    {
        "id": "web-developer",
        "title": "Web Developer",
        "roleCategory": "Web Development",
        "requiredSkills": [
            "HTML", "CSS", "JavaScript", "Bootstrap", "Python", "Flask"
        ],
        "educationKeywords": ["BCA", "BTech", "MCA", "Computer Science"],
        "summary": "Create responsive websites and web applications using frontend and backend technologies.",
        "experienceLabel": "Fresher / Entry Level",
        "workMode": "Any"
    },
    {
        "id": "business-analyst",
        "title": "Business Analyst",
        "roleCategory": "Business & Analytics",
        "requiredSkills": [
            "Excel", "SQL", "Power BI",
            "Communication", "Data Analysis", "Problem Solving"
        ],
        "educationKeywords": ["BBA", "BCA", "Bachelor", "MBA"],
        "summary": "Understand business requirements, analyze information and support data-driven decisions.",
        "experienceLabel": "Fresher / Entry Level",
        "workMode": "Any"
    }
]


# =========================================================
# MAIN MACHINE LEARNING CLASS
# =========================================================

class CareerMindMLModel:

    def __init__(self):

        missing = [
            str(path)
            for path in [MODEL_PATH, VECTORIZER_PATH, FEATURES_PATH]
            if not path.exists()
        ]

        if missing:
            raise FileNotFoundError(
                "Required ML model files are missing:\n"
                + "\n".join(missing)
            )

        self.model = joblib.load(MODEL_PATH)
        self.vectorizer = joblib.load(VECTORIZER_PATH)
        self.feature_columns = joblib.load(FEATURES_PATH)

        self.roles = list(self.model.classes_)

    # -----------------------------------------------------
    # SKILL EXTRACTION
    # -----------------------------------------------------

    def extract_skills(self, text: str) -> list[str]:

        text_lower = (text or "").lower()

        # Correct a few common OCR recognition mistakes.
        text_lower = text_lower.replace("power bl", "power bi")
        text_lower = text_lower.replace("powerbi", "power bi")
        text_lower = text_lower.replace("scikit learn", "scikit-learn")

        found = []

        for skill in SKILLS:

            pattern = (
                r"(?<![a-z0-9])"
                + re.escape(skill.lower())
                + r"(?![a-z0-9])"
            )

            if re.search(pattern, text_lower):
                found.append(skill)

        return found

    # -----------------------------------------------------
    # SECTION EXTRACTION
    # Supports headings with content on the same line.
    # -----------------------------------------------------

    @staticmethod
    def _extract_section(text: str, headings: list[str]) -> str:

        lines = (text or "").splitlines()

        all_headings = [
            "technical skills",
            "key responsibilities and capabilities",
            "key responsibilities & capabilities",
            "professional summary",
            "professional experience",
            "academic qualification",
            "personal projects",
            "work experience",
            "key skills",
            "certifications",
            "certificates",
            "responsibilities",
            "achievements",
            "education",
            "experience",
            "internship",
            "projects",
            "summary",
            "skills",
            "profile",
            "objective"
        ]

        all_headings = sorted(
            set(all_headings + headings),
            key=len,
            reverse=True
        )

        def make_pattern(names):

            return re.compile(
                r"^\s*("
                + "|".join(re.escape(name) for name in names)
                + r")\s*[:\-]?\s*(.*)$",
                re.IGNORECASE
            )

        target_pattern = make_pattern(
            sorted(headings, key=len, reverse=True)
        )

        end_pattern = make_pattern(all_headings)

        start_index = None
        collected = []

        for index, line in enumerate(lines):

            match = target_pattern.match(line.strip())

            if match:
                start_index = index
                first_content = match.group(2).strip()

                if first_content:
                    collected.append(first_content)

                break

        if start_index is None:
            return ""

        for line in lines[start_index + 1:]:

            line = line.strip()

            if not line:
                continue

            if end_pattern.match(line):
                break

            collected.append(line)

        return " ".join(collected).strip()

    # -----------------------------------------------------
    # NAME EXTRACTION
    # -----------------------------------------------------

    @staticmethod
    def _find_name(text: str) -> str:

        for line in text.splitlines()[:8]:

            line = line.strip()

            if not line or len(line) >= 65:
                continue

            if re.search(
                r"@|https?://|www\.|\d{5,}|\[.*\]",
                line,
                re.I
            ):
                continue

            if re.search(
                r"resume|curriculum vitae|profile|contact|objective",
                line,
                re.I
            ):
                continue

            if len(line.split()) <= 5:
                return line

        return ""

    # -----------------------------------------------------
    # EDUCATION EXTRACTION
    # -----------------------------------------------------

    @staticmethod
    def _find_education(text: str) -> str:

        patterns = [
            r"\bB\.?\s?C\.?\s?A\.?\b",
            r"\bB\.?\s?Tech\b",
            r"\bM\.?\s?C\.?\s?A\.?\b",
            r"\bM\.?\s?B\.?\s?A\.?\b",
            r"\bB\.?\s?Sc\b",
            r"\bM\.?\s?Sc\b",
            r"\bBachelor(?:'s)?\b",
            r"\bMaster(?:'s)?\b",
            r"\bGraduation\b",
            r"\b12th\b",
            r"\b10th\b"
        ]

        found = []

        for pattern in patterns:

            for match in re.finditer(pattern, text or "", re.I):

                value = match.group(0).strip()

                if value.lower() not in [
                    item.lower() for item in found
                ]:
                    found.append(value)

        return ", ".join(found)

    # -----------------------------------------------------
    # EXPERIENCE EXTRACTION
    # -----------------------------------------------------

    @staticmethod
    def _find_experience(text: str) -> str:

        text_lower = (text or "").lower()

        if re.search(
            r"\b(fresher|entry level|no experience)\b",
            text_lower
        ):
            return "Fresher"

        year_match = re.search(
            r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years|yrs|year|yr)",
            text_lower
        )

        if year_match:
            return year_match.group(0)

        if "internship" in text_lower or "intern" in text_lower:
            return "Internship"

        if (
            "work experience" in text_lower
            or "professional experience" in text_lower
        ):
            return "Experience mentioned"

        return ""

    # -----------------------------------------------------
    # EMAIL AND PHONE EXTRACTION
    # -----------------------------------------------------

    @staticmethod
    def _find_contact(text: str) -> tuple[str, str]:

        email_match = re.search(
            r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
            text or ""
        )

        phone_match = re.search(
            r"(?<!\d)(?:\+?\d{1,3}[-.\s]?)?[6-9]\d{9}(?!\d)",
            text or ""
        )

        return (
            email_match.group(0) if email_match else "",
            phone_match.group(0) if phone_match else ""
        )

    # -----------------------------------------------------
    # BUILD PROFILE FROM RESUME
    # -----------------------------------------------------

    def build_profile_from_upload(self, text: str) -> dict:

        skills_section = self._extract_section(
            text,
            ["skills", "technical skills", "key skills"]
        )

        projects_section = self._extract_section(
            text,
            ["projects", "personal projects"]
        )

        certifications_section = self._extract_section(
            text,
            ["certifications", "certificates"]
        )

        education_section = self._extract_section(
            text,
            ["education", "academic qualification"]
        )

        experience_section = self._extract_section(
            text,
            [
                "experience",
                "work experience",
                "professional experience",
                "internship"
            ]
        )

        summary = self._extract_section(
            text,
            [
                "summary",
                "professional summary",
                "profile",
                "objective"
            ]
        )

        # Extract skills from the full resume if no skills
        # section is detected.
        skills = self.extract_skills(
            skills_section or text
        )

        education = self._find_education(
            education_section or text
        )

        experience = self._find_experience(
            experience_section or text
        )

        email, phone = self._find_contact(text)

        return {
            "full_name": self._find_name(text),
            "education": education,
            "skills": ", ".join(skills),
            "experience": experience,
            "location": "",
            "work_mode": "Any",
            "expected_salary": "",
            "summary": summary,
            "phone": phone,
            "email": email,
            "projects": projects_section,
            "certifications": certifications_section,
            "raw_text": text
        }

    # -----------------------------------------------------
    # PREPARE THE 11 TRAINING FEATURES
    # -----------------------------------------------------

    def build_model_features(self, data: dict) -> dict:

        skills = str(data.get("skills", "") or "")
        education = str(data.get("education", "") or "")
        experience = str(data.get("experience", "") or "")
        summary = str(data.get("summary", "") or "")

        return {
            "education_level": education,
            "specialization": "",
            "institution_type": "",
            "experience_level": experience,
            "years_experience": self._extract_years(experience),
            "skills": skills,
            "tools_technologies": skills,
            "responsibilities": summary,
            "projects": str(data.get("projects", "") or ""),
            "certifications": str(data.get("certifications", "") or ""),
            "industry_exposure": ""
        }

    @staticmethod
    def _extract_years(experience: str) -> str:

        match = re.search(
            r"\d+(?:\.\d+)?\s*\+?\s*(?:years|yrs|year|yr)",
            str(experience or ""),
            re.I
        )

        return match.group(0) if match else ""

    # -----------------------------------------------------
    # MACHINE LEARNING ROLE PREDICTION
    # -----------------------------------------------------

    def predict_role(self, data: dict) -> tuple[str, float, dict]:

        feature_data = self.build_model_features(data)

        combined_text = " ".join(
            str(feature_data.get(column, "") or "")
            for column in self.feature_columns
        )

        prepared_text = clean_text(combined_text)

        vector = self.vectorizer.transform([prepared_text])

        predicted_role = self.model.predict(vector)[0]

        probabilities = self.model.predict_proba(vector)[0]

        role_scores = {
            str(role): round(float(score) * 100, 2)
            for role, score in zip(
                self.model.classes_,
                probabilities
            )
        }

        confidence = role_scores.get(
            str(predicted_role),
            0.0
        )

        return str(predicted_role), confidence, role_scores

    # -----------------------------------------------------
    # WORK MODE NORMALIZATION
    # -----------------------------------------------------

    @staticmethod
    def _normalize_work_mode(value: str) -> str:

        value = str(value or "Any").strip().lower()

        if value in {"remote", "hybrid", "on-site", "any"}:
            return value

        return "any"

    # -----------------------------------------------------
    # CAREER MATCH SCORING
    # -----------------------------------------------------

    def _score_role_profile(
        self,
        profile: dict,
        role_probability: float,
        user_data: dict
    ) -> dict:

        candidate_skills = self.extract_skills(
            str(user_data.get("skills", "")) + " "
            + str(user_data.get("summary", ""))
        )

        candidate_lower = {
            skill.lower() for skill in candidate_skills
        }

        required = profile["requiredSkills"]

        matched = [
            skill for skill in required
            if skill.lower() in candidate_lower
        ]

        missing = [
            skill for skill in required
            if skill.lower() not in candidate_lower
        ]

        skill_score = (
            len(matched) / len(required) * 100
            if required else 0
        )

        final_score = round(
            (skill_score * 0.65)
            + (role_probability * 0.35),
            2
        )

        candidate_location = str(
            user_data.get("location", "") or ""
        ).strip()

        work_mode = self._normalize_work_mode(
            user_data.get("work_mode", "Any")
        )

        reasons = []

        if matched:
            reasons.append(
                f"{len(matched)} of {len(required)} required skills match"
            )

        if role_probability:
            reasons.append(
                f"ML role score: {role_probability:.1f}%"
            )

        if not matched:
            reasons.append(
                "Build the listed technical skills to improve this fit"
            )

        return {
            "id": profile["id"],
            "title": profile["title"],
            "roleCategory": profile["roleCategory"],
            "company": "CareerMind Career Recommendation",
            "location": candidate_location or "Location not specified",
            "workMode": (
                work_mode.title()
                if work_mode != "any"
                else "Flexible"
            ),
            "experienceLabel": profile["experienceLabel"],
            "salary": "Not specified",
            "postedAgo": "Career recommendation",
            "requiredSkills": required,
            "educationKeywords": profile["educationKeywords"],
            "summary": profile["summary"],
            "fitReason": ". ".join(reasons),
            "matchPercent": min(
                99,
                max(0, final_score)
            ),
            "matchedSkills": matched,
            "missingSkills": missing
        }

    # -----------------------------------------------------
    # FINAL RESUME MATCHING
    # -----------------------------------------------------

    def match_resume(self, data: dict) -> dict:

        predicted_role, confidence, role_scores = (
            self.predict_role(data)
        )

        scored_profiles = []

        for profile in ROLE_PROFILES:

            probability = role_scores.get(
                profile["title"],
                0.0
            )

            scored_profiles.append(
                self._score_role_profile(
                    profile,
                    probability,
                    data
                )
            )

        scored_profiles.sort(
            key=lambda item: item["matchPercent"],
            reverse=True
        )

        # Match percentage should correspond to the
        # ML-predicted role, not simply the highest skill score.
        best_match = next(
            (
                item for item in scored_profiles
                if item["title"] == predicted_role
            ),
            scored_profiles[0] if scored_profiles else None
        )

        return {
            "topRole": predicted_role,
            "topMatchPercent": (
                best_match["matchPercent"]
                if best_match else 0
            ),
            "matchedJobs": scored_profiles,
            "predictedRole": predicted_role,
            "roleConfidence": confidence,
            "roleScores": role_scores,
            "engine": "Logistic Regression + TF-IDF + NLP skill matching"
        }


# =========================================================
# EASYOCR - LOAD READER ONLY ONCE
# =========================================================

_ocr_reader = None


def get_ocr_reader():

    global _ocr_reader

    if _ocr_reader is None:

        _ocr_reader = easyocr.Reader(
            ["en"],
            gpu=False
        )

    return _ocr_reader


# =========================================================
# IMAGE OCR
# =========================================================

def extract_image_text(image: Image.Image) -> str:

    reader = get_ocr_reader()

    image_array = np.array(
        image.convert("RGB")
    )

    results = reader.readtext(
        image_array,
        detail=0,
        paragraph=True
    )

    return "\n".join(results)


# =========================================================
# RESUME FILE TEXT EXTRACTION
# Supports PDF, scanned PDF, JPG, PNG, WEBP, DOCX, TXT
# =========================================================

def extract_text_from_upload(
    filename: str,
    file_bytes: bytes
) -> str:

    extension = Path(filename or "").suffix.lower()

    if not file_bytes:
        raise ValueError("Uploaded file is empty.")

    try:

        # ---------------- PDF / SCANNED PDF ----------------

        if extension == ".pdf":

            extracted_pages = []

            with fitz.open(
                stream=file_bytes,
                filetype="pdf"
            ) as pdf:

                for page in pdf[:10]:

                    page_text = page.get_text("text").strip()

                    # OCR pages that contain little or no text.
                    if len(page_text) < 30:

                        pix = page.get_pixmap(
                            matrix=fitz.Matrix(2, 2),
                            alpha=False
                        )

                        image = Image.open(
                            io.BytesIO(
                                pix.tobytes("png")
                            )
                        )

                        page_text = extract_image_text(image)

                    extracted_pages.append(page_text)

            text = "\n".join(extracted_pages)

        # ---------------- IMAGE RESUME ----------------

        elif extension in {
            ".jpg", ".jpeg", ".png", ".webp"
        }:

            image = Image.open(
                io.BytesIO(file_bytes)
            )

            text = extract_image_text(image)

        # ---------------- DOCX ----------------

        elif extension == ".docx":

            document = Document(
                io.BytesIO(file_bytes)
            )

            text = "\n".join(
                paragraph.text
                for paragraph in document.paragraphs
            )

        # ---------------- TXT ----------------

        elif extension in {".txt", ".text"}:

            text = file_bytes.decode(
                "utf-8",
                errors="ignore"
            )

        else:

            raise ValueError(
                "Unsupported format. Upload PDF, DOCX, TXT, JPG, PNG or WEBP."
            )

    except ValueError:
        raise

    except Exception as error:

        raise ValueError(
            f"Resume extraction failed: {error}"
        )

    text = text[:30000].strip()

    if len(text) < 20:

        raise ValueError(
            "No readable text found. Please upload a clearer resume."
        )

    return text


# =========================================================
# LOAD MODEL INSTANCE
# =========================================================

career_model = CareerMindMLModel()


# =========================================================
# APP COMPATIBILITY FUNCTION
# Used by app.py
# =========================================================

def build_profile_from_upload(
    filename: str,
    extracted_text: str
) -> dict:

    return career_model.build_profile_from_upload(
        extracted_text
    )
