import os
import json
from fastapi import APIRouter
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

router = APIRouter()
api_key = os.getenv("GEMINI_API_KEY") 
genai.configure(api_key=api_key)

class UserData(BaseModel):
    skills: list[str]
    goal: str
    knowledge_level: str

SYSTEM_INSTRUCTION = (
    "You are the TalentGrid API. Return strictly valid JSON formatted exactly as requested. "
    "Do not include markdown formatting or extra text.\n\n"
    "If knowledge_level is 'Low', return strictly:\n"
    "{\n"
    '  "assigned_track": "Sandbox",\n'
    '  "roadmap_steps": [{"id": "1", "title": "Fundamentals", "description": "Learn the basics"}],\n'
    '  "issue_title": "Build a simple practice component",\n'
    '  "issue_description": "A beginner-friendly introductory exercise to build core confidence.",\n'
    '  "acceptance_criteria": ["Setup the environment", "Implement the logic"],\n'
    '  "starter_code": "print(\'Hello World\')"\n'
    "}\n\n"
    "If knowledge_level is 'High', return strictly:\n"
    "{\n"
    '  "assigned_track": "Roadmap",\n'
    '  "roadmap_steps": [\n'
    '    {"id": "1", "title": "Advanced Architecture", "description": "Design the system architecture component"},\n'
    '    {"id": "2", "title": "Implementation", "description": "Develop the core functionality"}\n'
    "  ]\n"
    "}"
)

model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",
    system_instruction=SYSTEM_INSTRUCTION,
    generation_config=genai.types.GenerationConfig(
        temperature=0.2,
        response_mime_type="application/json",
    ),
)

@router.post("/api/route-user")
async def route_user(data: UserData):
    try:
        prompt = f"Primary Skills: {', '.join(data.skills)}\nCareer Objective: {data.goal}\nKnowledge Level: {data.knowledge_level}"
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"CRITICAL API ERROR: {e}")
        return {"error": str(e)}