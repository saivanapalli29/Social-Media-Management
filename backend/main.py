from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from langchain_ollama import OllamaLLM
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from sqlalchemy.orm import Session
import logging
import uuid
import os
import re
from datetime import datetime
from database import SessionLocal, engine, Base
import models  # Ensure this line is present to register your models
from sqlalchemy import inspect
app = FastAPI()

# CORS settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data models
class PromptRequest(BaseModel):
    text: str

class ReminderRequest(BaseModel):
    title: str
    description: str
    date: str  # e.g., "YYYY-MM-DD"
    time: str  # e.g., "HH:MM:SS"

# Logging configuration
logging.basicConfig(level=logging.INFO)
llm = OllamaLLM(model="llama3.2")

# Endpoint for generating roadmap
@app.post("/generate-roadmap/")
async def generate_roadmap(prompt: PromptRequest):
    logging.info(f"Received prompt: {prompt.text}")
    try:
        detailed_prompt = f"Based on the following business details, generate a phase-wise planning roadmap:\n{prompt.text}"
        roadmap_content = ""
        for chunk in llm.stream(detailed_prompt):
            roadmap_content += chunk

        pdf_path = f"/tmp/{uuid.uuid4()}.pdf"
        generate_pdf(roadmap_content, pdf_path)

        return {"pdf_url": f"http://localhost:8000/download-pdf/{os.path.basename(pdf_path)}"}
    except Exception as e:
        logging.error(f"Error generating roadmap: {e}")
        raise HTTPException(status_code=500, detail="Error generating roadmap")

@app.get("/download-pdf/{pdf_filename}")
async def download_pdf(pdf_filename: str):
    pdf_path = f"/tmp/{pdf_filename}"
    if os.path.exists(pdf_path):
        return FileResponse(pdf_path, media_type="application/pdf", filename="roadmap.pdf")
    raise HTTPException(status_code=404, detail="PDF file not found")

# Endpoint for setting a reminder
@app.post("/send-reminder/")
async def send_reminder(reminder: ReminderRequest):
    logging.info(f"Setting reminder for {reminder.title}")
    try:
        reminder_datetime = f"{reminder.date} {reminder.time}"
        logging.info(f"Reminder set for: {reminder_datetime}")
        
        # Logic to send a notification can be added here (email, SMS, etc.)
        return {"message": "Reminder set successfully", "reminder": reminder}
    except Exception as e:
        logging.error(f"Error setting reminder: {e}")
        raise HTTPException(status_code=500, detail="Failed to set reminder")

def generate_pdf(content: str, file_path: str):
    doc = SimpleDocTemplate(file_path, pagesize=letter, rightMargin=50, leftMargin=50, topMargin=50, bottomMargin=50)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        name="TitleStyle",
        fontSize=18,
        leading=22,
        spaceAfter=24,
        alignment=1,
        textColor=colors.darkblue,
        fontName="Helvetica-Bold"
    )
    subtitle_style = ParagraphStyle(
        name="SubtitleStyle",
        fontSize=14,
        leading=18,
        spaceAfter=14,
        textColor=colors.darkgreen,
        fontName="Helvetica-Bold"
    )
    body_style = ParagraphStyle(
        name="BodyText",
        fontSize=11,
        leading=14,
        spaceAfter=12,
        fontName="Helvetica"
    )
    bullet_style = ParagraphStyle(
        name="Bullet",
        fontSize=11,
        leading=14,
        leftIndent=20,
        bulletIndent=10,
        bulletFontName="Helvetica",
        spaceAfter=8,
        bulletColor=colors.black
    )

    elements = []
    elements.append(Paragraph("Generated Roadmap", title_style))

    sections = content.split('\n\n')
    for section in sections:
        if section.startswith("## "):
            elements.append(Spacer(1, 12))
            elements.append(Paragraph(section[3:], subtitle_style))
        elif section.startswith("- "):
            bullets = []
            for line in section.split("\n"):
                if line.startswith("- "):
                    text = line[2:]
                    formatted_text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
                    bullets.append(Paragraph(formatted_text, bullet_style))
            elements.extend(bullets)
            elements.append(Spacer(1, 10))
        else:
            formatted_text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', section)
            elements.append(Paragraph(formatted_text, body_style))
            elements.append(Spacer(1, 10))

    doc.build(elements)

# Example endpoint
@app.get("/")
async def root():
    return {"message": "Hello, World!"}

@app.on_event("startup")
async def startup():
    # Create the database tables if they don't exist
    logging.info("Creating databases...")
    Base.metadata.create_all(bind=engine)
@app.get("/check-tables/")
async def check_tables():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    return {"tables": tables}


if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000)
