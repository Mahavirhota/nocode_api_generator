from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import uvicorn
import os
from gemini_service import GeminiService
from generator import CodeGenerator

app = FastAPI(title="No-Code API Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

gemini_service = GeminiService()
code_generator = CodeGenerator()

class SuggestFieldsRequest(BaseModel):
    model_name: str
    description: Optional[str] = ""

class SuggestRoutesRequest(BaseModel):
    model_names: List[str]

class AnalyzeRequest(BaseModel):
    spec: Dict[str, Any]

class FixRequest(BaseModel):
    spec: Dict[str, Any]
    issues: List[Dict[str, str]]

class GenerateRequest(BaseModel):
    spec: Dict[str, Any]

@app.get("/")
def read_root():
    return {"message": "No-Code API Generator Backend is running"}

@app.post("/suggest/fields")
def suggest_fields(request: SuggestFieldsRequest):
    try:
        return gemini_service.suggest_fields(request.model_name, request.description)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/suggest/routes")
def suggest_routes(request: SuggestRoutesRequest):
    try:
        return gemini_service.suggest_routes(request.model_names)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze")
def analyze_spec(request: AnalyzeRequest):
    try:
        return gemini_service.analyze_spec(request.spec)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/fix")
def fix_spec(request: FixRequest):
    try:
        return gemini_service.fix_spec(request.spec, request.issues)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate")
def generate_api(request: GenerateRequest):
    zip_bytes = code_generator.generate_code(request.spec)
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=api_project.zip"}
    )

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
