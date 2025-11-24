import google.generativeai as genai
import os
import json
from typing import List, Dict, Any
from dotenv import load_dotenv

load_dotenv()

class GeminiService:
    def __init__(self):
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            print("Warning: GEMINI_API_KEY not found in environment variables.")
        else:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-flash-latest')

    def _generate_json(self, prompt: str) -> Any:
        if not hasattr(self, 'model'):
             raise ValueError("Gemini API key not configured. Please set GEMINI_API_KEY environment variable.")
        
        try:
            response = self.model.generate_content(
                prompt,
                generation_config={"response_mime_type": "application/json"}
            )
            return json.loads(response.text)
        except Exception as e:
            print(f"Error generating content: {e}")
            raise RuntimeError(f"Gemini API Error: {str(e)}")

    def suggest_fields(self, model_name: str, description: str = "") -> List[Dict[str, str]]:
        prompt = f"""
        Suggest a list of fields for a database model named '{model_name}'.
        Description: {description}
        
        Return a JSON object with a key "fields" containing a list of objects, each with "name" and "type".
        Supported types: string, integer, float, boolean, list.
        
        Example:
        {{
            "fields": [
                {{"name": "id", "type": "integer"}},
                {{"name": "name", "type": "string"}}
            ]
        }}
        """
        result = self._generate_json(prompt)
        return result.get("fields", [])

    def suggest_routes(self, model_names: List[str]) -> List[Dict[str, Any]]:
        prompt = f"""
        Suggest a list of API routes for the following models: {', '.join(model_names)}.
        Return a JSON object with a key "routes" containing a list of objects.
        Each route should have:
        - path (e.g., /users)
        - method (GET, POST, PUT, DELETE)
        - request_model (one of the provided models or null)
        - response_model (one of the provided models or null)
        - logic (create, read, update, delete, list)
        
        Example:
        {{
            "routes": [
                {{
                    "path": "/users",
                    "method": "POST",
                    "request_model": "User",
                    "response_model": "User",
                    "logic": "create"
                }}
            ]
        }}
        """
        result = self._generate_json(prompt)
        return result.get("routes", [])

    def analyze_spec(self, spec: Dict[str, Any]) -> List[Dict[str, str]]:
        prompt = f"""
        Analyze the following API specification for errors, conflicts, or missing parts.
        Spec: {json.dumps(spec)}
        
        Return a JSON object with a key "issues" containing a list of objects.
        Each issue should have:
        - type (error, warning)
        - message (description of the issue)
        - suggestion (how to fix it)
        
        Check for:
        - Routes using undefined models
        - Duplicate paths
        - Missing fields in models (if implied)
        """
        result = self._generate_json(prompt)
        return result.get("issues", [])

    def fix_spec(self, spec: Dict[str, Any], issues: List[Dict[str, str]]) -> Dict[str, Any]:
        prompt = f"""
        Fix the following API specification based on the identified issues.
        Spec: {json.dumps(spec)}
        Issues: {json.dumps(issues)}
        
        Return the corrected JSON spec.
        """
        # For fix, we expect the full spec back
        return self._generate_json(prompt)
