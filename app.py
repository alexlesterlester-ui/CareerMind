from flask import Flask, jsonify, request, render_template
from werkzeug.utils import secure_filename

from ml_model import (
    career_model,
    extract_text_from_upload,
    build_profile_from_upload
)

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "message": "CareerMind backend is running",
        "model_loaded": True,
        "roles": career_model.roles
    })


@app.route("/api/match-profile", methods=["POST"])
def match_profile():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "Invalid request. Expected JSON profile data."
            }), 400

        required_fields = ["education", "skills", "experience"]
        missing_fields = [
            field for field in required_fields
            if not str(data.get(field, "")).strip()
        ]

        if missing_fields:
            return jsonify({
                "error": "Please provide education, skills and experience.",
                "missing_fields": missing_fields
            }), 400

        result = career_model.match_resume(data)

        return jsonify(result), 200

    except Exception as error:
        app.logger.exception("Profile matching failed")
        return jsonify({
            "error": "Profile analysis failed.",
            "details": str(error)
        }), 500


@app.route("/api/analyze-upload", methods=["POST"])
def analyze_upload():
    try:
        if "resume" not in request.files:
            return jsonify({
                "error": "Resume file was not provided."
            }), 400

        uploaded_file = request.files["resume"]

        if not uploaded_file or not uploaded_file.filename:
            return jsonify({
                "error": "Please select a resume file."
            }), 400

        filename = secure_filename(uploaded_file.filename)
        file_bytes = uploaded_file.read()

        if not file_bytes:
            return jsonify({
                "error": "The uploaded file is empty."
            }), 400

        extracted_text = extract_text_from_upload(
            filename,
            file_bytes
        )

        profile_data = build_profile_from_upload(
            filename,
            extracted_text
        )

        result = career_model.match_resume(profile_data)

        # raw_text is used only during this request and is not returned.
        profile_response = {
            key: value
            for key, value in profile_data.items()
            if key != "raw_text"
        }

        return jsonify({
            "profile": profile_response,
            "result": result
        }), 200

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    except Exception as error:
        app.logger.exception("Resume upload analysis failed")
        return jsonify({
            "error": "Resume analysis failed.",
            "details": str(error)
        }), 500


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "File is too large. Maximum allowed size is 5 MB."
    }), 413


if __name__ == "__main__":
    app.run(debug=True)