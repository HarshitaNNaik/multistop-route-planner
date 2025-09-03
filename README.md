 Multi-Stop Route Planner

A web application to create multi-stop routes, view them on a map, export as GeoJSON/PDF, and analyze distance & ETA.  
The frontend is built with React + TypeScript + Leaflet, and the backend is powered by FastAPI.

---
Setup Instructions
1. Clone the repository
git clone https://github.com/HarshitaNNaik/multistop-route-planner.git
cd multistop-route-planner

3. Backend Setup
Navigate to the backend folder:
cd backend
Create a Python virtual environment:
python -m venv .venv
Install dependencies:
pip install -r requirements.txt
Run the backend server:
uvicorn app.main:app --reload
The backend will run at http://127.0.0.1:8000.

3. Frontend Setup
Navigate to the frontend folder:
cd ../frontend
Install Node.js dependencies:
npm install
Create .env from .env.example and fill in your API keys:
cp .env.example .env

VITE_MAPTILER_KEY → Your MapTiler API key

VITE_ORS_API_KEY → Your OpenRouteService API key

Start the frontend development server:

npm run dev
Open your browser at http://localhost:5173

4. Usage
Click on the map to add waypoints.
Buttons:
Clear Route → Removes all waypoints
Save Route → Stores route in backend
Analyze → Shows total distance & ETA
Export GeoJSON → Download route as GeoJSON
Export Map → Download map as PNG/PDF
Upload GeoJSON → Load route from a file

5. Environment Variables
Your .env should include:

# Frontend
VITE_MAPTILER_KEY=your_maptiler_api_key
VITE_ORS_API_KEY=your_openrouteservice_api_key

# Backend
DATABASE_URL=your_database_url_here
SECRET_KEY=your_secret_key_here











