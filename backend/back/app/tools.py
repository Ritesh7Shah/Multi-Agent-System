from typing import Optional
from langchain.tools import tool
from ddgs import DDGS
from langchain_community.utilities import WikipediaAPIWrapper
import pandas as pd
from langchain_experimental.agents import create_csv_agent
from langchain_openai import ChatOpenAI

import os

import datetime
import pickle
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from google.auth.transport.requests import Request
import base64
from email.mime.text import MIMEText
from openai import OpenAI
import logging
from dotenv import load_dotenv
from langchain.chains import LLMChain
from langchain.prompts import PromptTemplate
import json
import logging
import time
import re
# --- ENV & SETUP ---
load_dotenv()
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

client = OpenAI()
ddgs = DDGS()
wiki = WikipediaAPIWrapper()


# === SEARCH TOOLS ===

@tool("web_search")
def web_search(query: str) -> str:
    """Search the web using DuckDuckGo."""
    try:
        logger.info(f"Running web search for: {query}")
        # Use the modern DDGS API - get text results
        results = ddgs.text(query, max_results=5)
        
        if not results:
            return "No search results found."
        
        # Format the results into a readable string
        formatted_results = []
        for i, result in enumerate(results, 1):
            title = result.get('title', 'No title')
            body = result.get('body', 'No description')
            url = result.get('href', 'No URL')
            formatted_results.append(f"{i}. {title}\n{body}\nURL: {url}\n")
        
        return "\n".join(formatted_results)
    except Exception as e:
        logger.error(f"Web search error: {e}")
        return f"Web search failed: {e}"

@tool("wikipedia_search")
def wikipedia_search(query: str) -> str:
    """Search Wikipedia."""
    try:
        logger.info(f"Running Wikipedia search for: {query}")
        return wiki.run(query)
    except Exception as e:
        return f"Wikipedia search failed: {e}"

# === CSV TOOLS ===

@tool("analyze_csv")
def analyze_csv(file_path: str, question: str) -> str:
    """Analyze a CSV file and answer a question using GPT."""
    try:
        logger.info(f"Analyzing CSV: {file_path} with question: {question}")
        llm = ChatOpenAI(model_name="gpt-3.5-turbo", temperature=0)
        agent = create_csv_agent(llm, file_path, verbose=False, agent_type="openai-tools", allow_dangerous_code=True)
        return agent.run(question)
    except Exception as e:
        return f"Failed to analyze CSV: {str(e)}"

# === AUDIO TOOLS ===

@tool("transcribe_audio")
def transcribe_audio(file_path: str) -> str:
    """Transcribe an audio file using OpenAI Whisper API."""
    try:
        logger.info(f"Transcribing audio with OpenAI API: {file_path}")
        
        with open(file_path, "rb") as audio_file:
            transcript = client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file
            )
        
        return transcript.text
    except Exception as e:
        logger.error(f"OpenAI Whisper API transcription failed: {e}")
        return f"Transcription failed: {str(e)}"
    
from gtts import gTTS

@tool("text_to_speech")
def text_to_speech(text: str) -> str:
    """Convert text to speech using gTTS and return path to MP3 file."""
    try:
        logger.info("Converting text to speech using gTTS")
        UPLOAD_DIR = "temp_uploads"
        os.makedirs(UPLOAD_DIR, exist_ok=True)

        filename = "tts_output.mp3"
        filepath = os.path.join(UPLOAD_DIR, filename)

        tts = gTTS(text)
        tts.save(filepath)

        return f"/audio/{filename}"
    except Exception as e:
        logger.error(f"TTS failed: {e}")
        return f"TTS failed: {str(e)}"



# === CALENDAR TOOLS ===

SCOPES_CALENDAR = ['https://www.googleapis.com/auth/calendar']

def get_calendar_service():
    creds = None
    try:
        if os.path.exists('token.pickle'):
            with open('token.pickle', 'rb') as token_file:
                creds = pickle.load(token_file)
        if not creds or not creds.valid:
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            else:
                flow = InstalledAppFlow.from_client_secrets_file('credentials.json', SCOPES_CALENDAR)
                creds = flow.run_local_server(port=0)
            with open('token.pickle', 'wb') as token_file:
                pickle.dump(creds, token_file)
        return build('calendar', 'v3', credentials=creds)
    except Exception as e:
        logger.error(f"Google Calendar auth error: {e}")
        raise

@tool("create_event")
def create_event(summary: str, description: str, start_time: str, end_time: str) -> str:
    """Create a calendar event."""
    try:
        logger.info("Creating calendar event")

        # Fix datetime to include seconds if missing
        if len(start_time) == 16:
            start_time += ":00"
        if len(end_time) == 16:
            end_time += ":00"

        event = {
            'summary': summary,
            'description': description,
            'start': {
                'dateTime': start_time,
                'timeZone': 'Asia/Kathmandu'
            },
            'end': {
                'dateTime': end_time,
                'timeZone': 'Asia/Kathmandu'
            }
        }

        logger.info(f"Payload to Google Calendar: {event}")
        service = get_calendar_service()
        created_event = service.events().insert(calendarId='primary', body=event).execute()
        return created_event.get('htmlLink')
    except Exception as e:
        logger.error(f"Failed to create event: {e}")
        return f"Failed to create event: {str(e)}"


@tool("list_upcoming_events")
def list_upcoming_events(max_events: int = 5) -> str:
    """List upcoming calendar events."""
    try:
        logger.info("Listing upcoming events")
        service = get_calendar_service()
        now = datetime.datetime.utcnow().isoformat() + 'Z'
        events_result = service.events().list(
            calendarId='primary',
            timeMin=now,
            maxResults=max_events,
            singleEvents=True,
            orderBy='startTime'
        ).execute()
        events = events_result.get('items', [])
        if not events:
            return "No upcoming events found."
        return "\n".join(
            f"{event['start'].get('dateTime', event['start'].get('date'))} - {event['summary']}"
            for event in events
        )
    except Exception as e:
        return f"Failed to list events: {str(e)}"

# === EMAIL TOOLS ===

SCOPES_GMAIL = [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/gmail.compose'
]

def get_gmail_service():
    # CHANGE 1: Use environment variable for token path
    token_path = os.getenv('TOKEN_PATH', 'token.pickle')  # Default fallback
    
    # CHANGE 2: Use environment variable for credentials path
    credentials_path = os.getenv('CREDENTIALS_PATH', 'credentials.json')
    
    creds = None
    try:
        # Create directory if needed
        os.makedirs(os.path.dirname(token_path), exist_ok=True)
        
        # CHANGE 3: Check if token exists and is a file
        if os.path.exists(token_path) and os.path.isfile(token_path):
            with open(token_path, 'rb') as token_file:
                creds = pickle.load(token_file)
                
        if not creds or not creds.valid:
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            else:
                flow = InstalledAppFlow.from_client_secrets_file(
                    credentials_path, SCOPES_GMAIL)  # Use variable here
                creds = flow.run_local_server(port=0)
                
            # CHANGE 4: Save token to specified path
            with open(token_path, 'wb') as token_file:
                pickle.dump(creds, token_file)
                
        return build('gmail', 'v1', credentials=creds)
    except Exception as e:
        logger.error(f"Gmail auth error: {e}")
        raise

def send_email(params: dict) -> str:
    """Send email with structured parameters: {'to': '', 'subject': '', 'message_body': ''}"""
    try:
        to = params.get("to")
        subject = params.get("subject", "Important Information")
        message_body = params.get("message_body", "Please see the information you requested.")

        if not to:
            return "❌ Missing email recipient"

        logger.info(f"Sending email to {to}")
        service = get_gmail_service()
        message = MIMEText(message_body)
        message['to'] = to
        message['subject'] = subject
        raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode()
        send_message = service.users().messages().send(userId='me', body={'raw': raw_message}).execute()
        return f"Email sent successfully to {to}"
    except Exception as e:
        # CHANGE 5: Add more detailed error logging
        logger.error(f"Email send failed: {str(e)}")
        return f"Failed to send email: {str(e)}"

@tool("send_email", return_direct=True)
def send_email_wrapper(arg: str) -> str:
    """Send an email using natural language or structured format."""
    try:
        logger.info("Processing email request")
        
        # CHANGE 6: First try to parse as JSON
        try:
            params = json.loads(arg)
            if isinstance(params, dict) and params.get("to"):
                logger.info("Using JSON parameters for email")
                return send_email(params)
        except json.JSONDecodeError:
            params = {
                "to": "",
                "subject": "Important Information",
                "message_body": "Please see the information you requested."
            }
        
        # CHANGE 7: Improved regex patterns
        email_match = re.search(r'[\w\.-]+@[\w\.-]+\.[a-zA-Z]{2,}', arg)
        if email_match:
            params["to"] = email_match.group(0)
        
        # Extract subject - more robust pattern
        subject_match = re.search(r'subject\s*[:=\s]*["\']?([^"\'\n]+)', arg, re.IGNORECASE)
        if subject_match:
            params["subject"] = subject_match.group(1).strip()
        
        # Extract message body - more robust pattern
        body_match = re.search(r'(?:body|message|content)\s*[:=\s]*["\']?([^"\']+)', arg, re.IGNORECASE | re.DOTALL)
        if not body_match:
            # Try to capture everything after "message" keyword
            body_match = re.search(r'message\s+([^\.]+\.?[^\.]*)', arg, re.IGNORECASE | re.DOTALL)
        if body_match:
            params["message_body"] = body_match.group(1).strip()
        
        if params["to"]:
            logger.info(f"Sending email with params: {params}")
            return send_email(params)
        else:
            return "❌ No valid email address found in the request"
    
    except Exception as e:
        logger.error(f"Email processing failed: {str(e)}")
        return f"❌ Email sending failed: {str(e)}"

# === SUMMARIZATION TOOL ===

@tool("summarize_text")
def summarize_text(text: str) -> str:
    """Summarize long text using GPT-3.5-turbo."""
    try:
        logger.info("Summarizing text")
        messages = [
            {"role": "system", "content": "You are a helpful assistant that summarizes texts concisely."},
            {"role": "user", "content": f"Summarize this:\n{text}"}
        ]
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=150,
            temperature=0.5
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"Summarization failed: {str(e)}"
