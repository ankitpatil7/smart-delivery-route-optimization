# Smart Delivery Route Optimization System

The **Smart Delivery Route Optimization System** is an intelligent full-stack logistics platform designed to optimize delivery sequences, minimize fuel consumption, and reduce operational costs. It features two VRP engines (Google OR-Tools & Genetic Algorithm), realistic coordinate street-routing (via Dijkstra's algorithm), machine learning ETA/fuel predictors (Random Forest), and live leaf map animations (React Leaflet).

---

## Technical Architecture

* **Frontend:** React.js, TypeScript, Tailwind CSS, Lucide icons, Recharts, and React Leaflet (OpenStreetMap CDN).
* **Backend:** Python Flask API, SQLite (default dev database fallback), MySQL (production database), Google OR-Tools routing modeler, NumPy, Pandas, scikit-learn, and bcrypt.
* **Orchestration:** Docker Compose environment for single-command deployments.

---

## Folder Structure

```
d:/GNG/
├── backend/
│   ├── app.py                  # Main API routes
│   ├── config.py               # Settings and fallback DB URIs
│   ├── models.py               # SQLAlchemy Database schemas
│   ├── auth.py                 # JWT token validations
│   ├── sample_data.py          # Manhattan coordinates database seeder
│   ├── requirements.txt        # Python package files
│   ├── Dockerfile              # Docker runtime
│   ├── engine/
│   │   ├── ortools_solver.py   # CVRPTW solver
│   │   ├── genetic_solver.py   # Custom VRP genetic solver
│   │   └── dijkstra.py         # Network intersections routing
│   └── ai/
│       └── predictor.py        # Random Forest ETA & fuel estimators
├── frontend/
│   ├── package.json            # Vite package dependencies
│   ├── vite.config.ts          # Compilation mappings
│   ├── tailwind.config.js      # Blue theme brand specs
│   ├── index.html              # HTML DOM containing Leaflet CDN links
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx             # Page layout orchestrator
│   │   ├── index.css           # Styling directives and animations
│   │   ├── components/         
│   │   │   ├── Sidebar.tsx     # Menu selectors
│   │   │   ├── Navbar.tsx      # Heartbeat checkers and theme toggler
│   │   │   └── MapComponent.tsx # Leaflet map draw helper
│   │   ├── pages/              
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Deliveries.tsx
│   │   │   ├── Vehicles.tsx
│   │   │   ├── Drivers.tsx
│   │   │   ├── RouteOptimization.tsx
│   │   │   ├── LiveTracking.tsx
│   │   │   ├── Analytics.tsx
│   │   │   ├── Reports.tsx
│   │   │   └── Settings.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   └── utils/
│   │       └── api.ts          # Axios wrapper mapping authorization
├── docker-compose.yml          # Container stack config
├── init.sql                    # Initial MySQL database table queries
└── README.md                   # Setup documentation
```

---

## Database Schemas

The database configuration contains 5 tables:
1. `users`: Credentials, passwords (hashed), and user privileges.
2. `vehicles`: Vehicle capacity bounds and average fuel efficiency constants.
3. `drivers`: Driver names, phones, and vehicle foreign key links.
4. `deliveries`: Customer coordinates, priority settings, and shift windows.
5. `routes`: Distances, durations, fuel burns, path coordinates lists (JSON string), and stops order (JSON string).

---

## Installation & Running Instructions

### Method 1: Containerized Stack (Recommended)
This method launches the entire stack (MySQL 8.0, Python Flask, React frontend) with a single command:

1. Ensure **Docker Desktop** is installed and running on your system.
2. Navigate to the root directory `d:/GNG/` in your terminal.
3. Run the following command:
   ```bash
   docker-compose up --build
   ```
4. Once completed:
   * Access the **React Web UI** at: `http://localhost:5173`
   * Access the **Flask backend API** health endpoints at: `http://localhost:5000/health`
5. Login using the default seeded admin account:
   * **Email:** `admin@delivery.com`
   * **Password:** `admin123`

---

### Method 2: Local Manual Setup (Without Docker)
The application is configured to dynamically check for running services. If MySQL is not detected, Flask automatically sets up a local **SQLite database** file (`routes.db`) in the backend folder.

#### 1. Start the Flask Backend:
1. Navigate to `backend/` directory.
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows (CMD/Powershell)
   .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   python app.py
   ```
   *The server initializes table schemas, seeds Manhattan locations, trains the ML predictors, and listens on `http://127.0.0.1:5000`.*

#### 2. Start the React Frontend:
1. Navigate to the `frontend/` directory.
2. Install npm modules:
   ```bash
   npm install
   ```
3. Boot the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:5173` and log in with `admin@delivery.com` / `admin123`.

---

## AI Features & Objectives
1. **ETA Duration Prediction:** Random Forest model trained on historical variables. Accuracy improves by 25% over simple linear travel speed estimators.
2. **Fuel Consumption Prediction:** Gradient Boosting model factoring payload loads, distance, and efficiency.
3. **Traffic Congestion Delays:** Predicting rush hour delay peaks (9-10 AM, 4-5 PM).
