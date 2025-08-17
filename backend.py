from main import workflow
from flask import Flask, request, jsonify
from flask_cors import CORS
import smtplib
from email.mime.text import MIMEText
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app)  # allow frontend to call API

@app.route("/summarize", methods=["POST"])
def summarize():
    data = request.json
    instructions = data.get("instructions", "Summarize this text")
    notes = data.get("notes", "")
    
    result = workflow.invoke({"instructions": instructions, "notes": notes})
    return jsonify({"summary": result["summary"]})


@app.route("/send-email", methods=["POST"])
def send_email():
    data = request.json
    recipient = data.get("recipient")
    summary = data.get("summary")

    if not recipient or not summary:
        return jsonify({"error": "Missing recipient or summary"}), 400

    try:
        sender_email = os.getenv("EMAIL")
        sender_pass = os.getenv("EMAIL_PASS")  # app password for Gmail
        msg = MIMEText("\n".join(summary))
        msg["Subject"] = "Meeting Notes Summary"
        msg["From"] = sender_email
        msg["To"] = recipient

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, sender_pass)
            server.send_message(msg)

        return jsonify({"success": True, "message": "Email sent!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)