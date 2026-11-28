# DriveSafe AI backend

## Setup

From the project root, install the backend requirements into the existing virtual environment:

```powershell
cd backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## Run

From `backend`, start the API server:

```powershell
..\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```

The interactive API documentation is available at <http://127.0.0.1:8000/docs>.

## Test one image

With the server running, post an image and model id:

```powershell
..\.venv\Scripts\python.exe test_api.py path\to\image.jpg cnn
```
