import os
import zipfile
import io
from jinja2 import Template
from typing import Dict, Any

class CodeGenerator:
    def __init__(self):
        self.main_template = Template("""
from fastapi import FastAPI
from .routes import router
from .models import Base, engine

app = FastAPI(title="Generated API")

Base.metadata.create_all(bind=engine)

app.include_router(router)

@app.get("/")
def read_root():
    return {"message": "API is running"}
""")

        self.models_template = Template("""
from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship, declarative_base
from sqlalchemy import create_engine
from pydantic import BaseModel
from typing import List, Optional

DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
Base = declarative_base()

{% for model_name, fields in models.items() %}
class {{ model_name }}DB(Base):
    __tablename__ = "{{ model_name.lower() }}s"
    id = Column(Integer, primary_key=True, index=True)
    {% for field_name, field_type in fields.items() %}
    {% if field_type == 'string' %}
    {{ field_name }} = Column(String)
    {% elif field_type == 'integer' %}
    {{ field_name }} = Column(Integer)
    {% elif field_type == 'boolean' %}
    {{ field_name }} = Column(Boolean)
    {% elif field_type == 'float' %}
    {{ field_name }} = Column(Float)
    {% endif %}
    {% endfor %}

class {{ model_name }}(BaseModel):
    id: Optional[int] = None
    {% for field_name, field_type in fields.items() %}
    {% if field_type == 'string' %}
    {{ field_name }}: str
    {% elif field_type == 'integer' %}
    {{ field_name }}: int
    {% elif field_type == 'boolean' %}
    {{ field_name }}: bool
    {% elif field_type == 'float' %}
    {{ field_name }}: float
    {% elif field_type == 'list' %}
    {{ field_name }}: List[str] = [] # Simplified list support
    {% endif %}
    {% endfor %}
    
    class Config:
        orm_mode = True
{% endfor %}
""")

        self.routes_template = Template("""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List
from .models import *

router = APIRouter()

def get_db():
    db = Session(bind=engine)
    try:
        yield db
    finally:
        db.close()

{% for route in routes %}
{% set model = route.request_model %}
{% set path = route.path %}
{% set method = route.method.lower() %}
{% set logic = route.logic %}

@router.{{ method }}("{{ path }}", response_model={{ route.response_model if route.response_model else 'dict' }})
def {{ logic }}_{{ path.strip('/').replace('/', '_') }}(
    {% if method in ['post', 'put'] %}item: {{ model }}, {% endif %}
    db: Session = Depends(get_db)
):
    {% if logic == 'create' %}
    db_item = {{ model }}DB(**item.dict(exclude={'id'}))
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item
    {% elif logic == 'read' %}
    # Simplified read all for now
    return db.query({{ route.response_model }}DB).all()
    {% elif logic == 'static' %}
    return {"message": "Static response"}
    {% else %}
    return {"message": "Not implemented yet"}
    {% endif %}

{% endfor %}
""")

    def generate_code(self, spec: Dict[str, Any]) -> bytes:
        models = spec.get("models", {})
        routes = spec.get("routes", [])

        main_code = self.main_template.render()
        models_code = self.models_template.render(models=models)
        routes_code = self.routes_template.render(routes=routes, models=models)

        # Create ZIP in memory
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
            zip_file.writestr("app/main.py", main_code)
            zip_file.writestr("app/models.py", models_code)
            zip_file.writestr("app/routes.py", routes_code)
            zip_file.writestr("app/__init__.py", "")
            zip_file.writestr("requirements.txt", "fastapi\nuvicorn\nsqlalchemy\npydantic\n")

        return zip_buffer.getvalue()
