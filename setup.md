**Project Setup**

- **Purpose:**: Setup instructions to run the backend Node server, the Python ML inference server, and connect to MongoDB (local or Atlas).

**Prerequisites**

- **Node.js**: Install Node.js (recommended v18 or later). Confirm with `node -v` and `npm -v`.
- **Python**: Install Python 3.10+ and `pip`. Confirm with `python --version`.
- **MongoDB**: Either install MongoDB Community Server locally (Windows) or create a free cluster on MongoDB Atlas.

**Repository layout (important paths)**

- **Backend root:** `backend/` (contains `server.js`, API routes, `package.json`)
- **Python ML:** `backend/python/` (contains `inference.py`, `requirements.txt`, `models/`)
- **Frontend:** `frontend/` (static files served from Express)
- **Uploads:** `backend/uploads/complaint_images` (images saved here)

**1) Backend (Node) setup**

- Open PowerShell and navigate to the backend folder:

```powershell
cd E:\with-Ml-with-Image\backend
```

- Install Node dependencies:

```powershell
npm install
```

- Environment variables: Create a `.env` file in `backend/` with at least the following values:

```text
# backend/.env (example)
MONGO_URI=mongodb://localhost:27017/complaints_db
JWT_SECRET=replace_with_a_secure_random_string
PORT=5000
```

- Note: `server.js` expects `MONGO_URI` and `JWT_SECRET`. If you see ESM import errors ("Cannot use import statement outside a module"), ensure `backend/package.json` contains:

```json
{
  "type": "module"
}
```

- Start the server (simple run):

```powershell
node server.js
```

- (Optional) For local development with automatic restart, install `nodemon` globally and run:

```powershell
npm install -g nodemon
nodemon server.js
```

**2) MongoDB setup**

- Local (Windows) - quick steps:

  - Download MongoDB Community Server from the MongoDB website and run the installer.
  - Choose the "Install MongoDB as a Service" option to run automatically, or run `mongod` manually.
  - By default a local DB is available at `mongodb://localhost:27017`.
  - Create a database named e.g. `complaints_db` (the app will create collections as needed).

- MongoDB Atlas (cloud) - quick steps:
  - Create an account at MongoDB Atlas and create a free cluster.
  - Create a database user and whitelist your IP (or use 0.0.0.0/0 for testing).
  - Get the connection string, e.g.:

```
mongodb+srv://<username>:<password>@cluster0.abcd.mongodb.net/complaints_db?retryWrites=true&w=majority
```

- Put that string into `backend/.env` as `MONGO_URI`. Replace `<username>` and `<password>`.

**3) Python ML server setup**

- Navigate to the Python folder and create a virtual environment:

```powershell
cd E:\with-Ml-with-Image\backend\python
python -m venv .venv
. .venv\Scripts\Activate.ps1
```

- Install Python packages:

```powershell
pip install -r requirements.txt
```

- Models: Ensure the pre-trained model files exist under `backend/python/models/` with these names (or adjust `inference.py` paths):

  - `text_model.pkl`
  - `text_vectorizer.pkl`
  - `urgency_model.pkl`
  - `urgency_vectorizer.pkl`

- Run the inference server:

```powershell
python inference.py
```

- The ML server listens on `http://localhost:7000/predict` by default. The Node backend will call it if configured to.

**4) Frontend**

- The frontend is static and served by the Express server. Once the Node server runs, open:

```
http://localhost:5000/
```

or (explicit citizen page):

```
http://localhost:5000/citizen/index.html
```

**5) Uploads and storage**

- The app stores uploaded images in `backend/uploads/complaint_images`. The project includes code to create this folder automatically (`utils/storage.js`). Ensure the Node process has write permissions to the `backend/uploads` folder.

**6) Common environment variables (summary)**

- `MONGO_URI` - MongoDB connection string.
- `JWT_SECRET` - secret for signing JWTs (set to a secure random string in production).
- `PORT` - port for Node server (defaults to `5000`).

**7) Running both servers concurrently (dev tip)**

- Open two PowerShell windows/tabs.
  - Window A: Start Node server

```powershell
cd E:\with-Ml-with-Image\backend
node server.js
```

- Window B: Start Python server

```powershell
cd E:\with-Ml-with-Image\backend\python
. .venv\Scripts\Activate.ps1
python inference.py
```

**8) Troubleshooting**

- If you get ESM/`import` errors, add `"type": "module"` to `backend/package.json` or run Node with experimental modules depending on your Node version.
- If MongoDB connection fails, confirm `MONGO_URI` in `.env` and that the database is reachable from your machine.
- If ML server returns `Missing file` messages, confirm model `.pkl` files exist in `backend/python/models/`.

**9) Optional improvements**

- Add `concurrently` to run Node + Python with one command, or use `pm2` for production processes.
- Use HTTPS and secure environment management for production (don't store secrets in plaintext `.env` in shared repos).

---

If you want, I can also create a `.env.example` file, add `type: module` to `backend/package.json` if needed, or add a simple `run-dev` script to `package.json` to start both services. Which would you like next?
