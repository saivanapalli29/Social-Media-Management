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
from database import SessionLocal, engine, Base, get_db
import models  # Ensure this line is present to register your models
from sqlalchemy import inspect
from celery import Celery  # Assuming your celery instance is in celery.py
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

app = FastAPI()

# CORS settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# pydantic models
class PromptRequest(BaseModel):
    text: str

class UserEventCreate(BaseModel):
    user_email: str
    user_name: str
    event_title: str
    event_date: datetime
    reminder_time: datetime
    reminder_sent: bool = False

class PostRequest(BaseModel):
    post_content: str
    hashtags: str

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
@app.post("/user_events/")
async def create_user_event(event:UserEventCreate, db: Session = Depends(get_db)):
    db_event = models.UserEvent(
        user_email=event.user_email,
        user_name=event.user_name,
        event_title=event.event_title,
        event_date=event.event_date,
        reminder_time=event.reminder_time,
        reminder_sent=event.reminder_sent
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return {"message": "Reminder set successfully!", "event_id": db_event.id}

def send_email(to_email, event_title, event_date):
    try:
        sender_email = "insightspro9@gmail.com"
        sender_password = "tdbx yrjy vsck bqoi"
        smtp_server = "smtp.gmail.com"
        smtp_port = 587

        msg = MIMEMultipart()
        msg['From'] = sender_email
        msg['To'] = to_email
        msg['Subject'] = f"Reminder for {event_title}"

        body = f"Hi, this is a reminder for your event '{event_title}' scheduled on {event_date}."
        msg.attach(MIMEText(body, 'plain'))

        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(msg)
        print("Email sent successfully")
    except Exception as e:
        logger.error(f"Error sending email: {e}")  # Use logger to log the error

# Logging configuration
logging.basicConfig(level=logging.INFO)
llm = OllamaLLM(model="llama3.2")

# Endpoint for generating roadmap
@app.post("/generate-roadmap/")
async def generate_roadmap(prompt: PromptRequest):
    logging.info(f"Received prompt: {prompt.text}")
    try:
        # Constructing a prompt for generating the roadmap
        detailed_prompt = f"Based on the following business details, generate a weekly planning organized roadmap: {prompt.text}"
        
        # Using the LLM to generate content
        roadmap_content = ""
        for chunk in llm.stream(detailed_prompt):
            roadmap_content += chunk
        
        # Log the generated content for debugging
        logging.info(f"Generated roadmap content: {roadmap_content}")
        
        # Validate if the content is generated
        if not roadmap_content.strip():
            raise HTTPException(status_code=500, detail="Failed to generate content from the prompt")
        
        # Generate the PDF
        pdf_path = f"/tmp/{uuid.uuid4()}.pdf"
        generate_pdf(roadmap_content, pdf_path)
        
        # Return the URL for the generated PDF
        return {"pdf_url": f"http://localhost:8000/download-pdf/{os.path.basename(pdf_path)}"}
    
    except Exception as e:
        logging.error(f"Error generating roadmap: {e}")
        raise HTTPException(status_code=500, detail="Error generating roadmap")

    logging.info(f"Received prompt: {prompt.text}")
    try:
        detailed_prompt = f"Based on the following business details, generate a weekly planning organized roadmap :prompt.text"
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

@app.post("/generate-post/")
async def generate_post(request: PostRequest):
    post_content = request.post_content
    hashtags = request.hashtags
    logging.info(f"Received post content: {post_content}")
    logging.info(f"Received hashtags: {hashtags}")

    try:
        # Construct prompt for Ollama to generate a blog post with hashtag suggestions
        detailed_prompt = (
            f"Write a short and efficient blog post based on the content:\n'{post_content}'\n"
            f"Also suggest relevant hashtags based on the content."
        )

        # Generate content using Ollama LLM
        blog_content = ""
        for chunk in llm.stream(detailed_prompt):
            blog_content += chunk

        if not blog_content.strip():
            raise HTTPException(status_code=500, detail="Failed to generate content")

        # Extract hashtags from the generated content (if any)
        hashtags_suggestions = re.findall(r"#\w+", blog_content)

        # Logging the generated content and hashtags in the terminal
        logging.info(f"Generated blog content: {blog_content.strip()}")
        logging.info(f"Suggested hashtags: {hashtags_suggestions if hashtags_suggestions else 'No hashtags found'}")

        # Response to the frontend
        return {
            "message": "Post generated successfully",
            "generated_content": blog_content.strip(),
            "hashtags": hashtags_suggestions if hashtags_suggestions else []
        }
    except Exception as e:
        logging.error(f"Error generating post: {e}")
        raise HTTPException(status_code=500, detail="Error generating post")


    
if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000)
