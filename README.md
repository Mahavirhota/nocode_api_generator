# No-Code API Generator Tool

A web-based tool that allows users to visually design FastAPI APIs (models and routes) and automatically generate the corresponding Python code. The tool leverages Google Gemini API for intelligent suggestions, error detection, and automatic conflict resolution.

## Features

- **Model Builder**: Visually create data models with fields and types.
- **Route Builder**: Define API routes with methods, paths, and logic.
- **Gemini AI Integration**:
    - Suggest fields for models based on descriptions.
    - Suggest routes based on models.
    - Analyze API spec for errors.
    - Auto-fix issues.
- **Code Generation**: Generate a downloadable ZIP containing a ready-to-run FastAPI project.

## Project Structure

- `backend/`: FastAPI backend handling AI logic and code generation.
- `frontend/`: React + Vite frontend for the visual builder.

## How to Run

### Prerequisites
- Python 3.8+
- Node.js & npm
- A Google Gemini API Key

### 1. Start the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up your API Key:
   - Create a `.env` file in the `backend/` directory.
   - Add your key: `GEMINI_API_KEY=your_api_key_here`
   
5. Run the server:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```

### 2. Start the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### 3. Use the Tool

1.  Open your browser at the URL shown in the frontend terminal (usually `http://localhost:5173`).
2.  **Add a Model**: Enter a name (e.g., "User") and click "Add Model".
3.  **Ask AI**: Click "Auto-Fill Fields" to let Gemini suggest fields based on the name/description.
4.  **Add Routes**: Go to Route Builder and click "Suggest Routes".
5.  **Analyze**: Click "Analyze" to check for any issues in your spec.
6.  **Generate**: Click "Generate API" to download the ZIP file.
7.  **Run Generated API**: Extract the ZIP, install requirements, and run the generated `main.py`.

## Troubleshooting

- **API Errors**: If you see an error about "Gemini API key not configured", please ensure you have set the `GEMINI_API_KEY` in the `.env` file or environment variables.
- **Frontend Issues**: If the UI doesn't load, check the browser console for errors.

## Deployment on Vercel

1.  Push this repository to GitHub.
2.  Go to [Vercel](https://vercel.com) and "Add New Project".
3.  Import your GitHub repository.
4.  **Framework Preset**: Vercel should automatically detect Vite. If not, select "Vite".
5.  **Root Directory**: Keep as `./` (or select `frontend` if you only want to deploy frontend, but for full stack keep root).
    *   *Correction*: Since this is a monorepo-style setup, you might need to configure the Root Directory as `frontend` for the frontend build, but that breaks the backend.
    *   **Recommended**: Leave Root Directory as `./`.
    *   **Build Command**: `cd frontend && npm install && npm run build`
    *   **Output Directory**: `frontend/dist`
    *   **Install Command**: `pip install -r backend/requirements.txt` (This is for backend, but Vercel handles Python automatically if detected).
    
    *Actually, for Vercel Python + Vite in one repo:*
    - Leave Root Directory as `./`.
    - Build Command: `cd frontend && npm install && npm run build`
    - Output Directory: `frontend/dist`
    - Environment Variables: Add `GEMINI_API_KEY`.

6.  Deploy!

