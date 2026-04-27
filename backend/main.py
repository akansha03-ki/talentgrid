"""
TalentGrid Backend — main.py
FastAPI application with CORS enabled for the TalentGrid AI career routing platform.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ai_router import router

# ---------------------------------------------------------------------------
# App initialisation
# ---------------------------------------------------------------------------
app = FastAPI(
    title="TalentGrid API",
    description="AI-powered career path routing engine",
    version="0.1.0",
)

# CORS middleware — allows the frontend to connect during dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the AI router
app.include_router(router)

# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
async def health_check():
    """Simple health-check endpoint."""
    return {"status": "ok", "service": "TalentGrid API"}


# ---------------------------------------------------------------------------
# Dev server entry-point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
