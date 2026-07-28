import os
import sys
import time
import subprocess
import webbrowser
import urllib.request
import signal

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

def print_banner():
    print("=" * 65)
    print(" 🧠  MindCare AI - One-Click Launcher  🚀")
    print("=" * 65)
    print(" Starting Backend (FastAPI on http://127.0.0.1:8000)")
    print(" Starting Frontend (Vite React on http://localhost:3000)")
    print("=" * 65)

def check_and_train_model():
    model_path = os.path.join(BACKEND_DIR, "model.pkl")
    if not os.path.exists(model_path):
        print("⚡ Trained ML model artifact not found. Training RandomForest now...")
        train_script = os.path.join(BACKEND_DIR, "train.py")
        subprocess.run([sys.executable, train_script], check=True)
        print("✅ Model trained successfully.")
    else:
        print("✅ ML Model ready (backend/model.pkl found).")

def wait_for_backend(url="http://127.0.0.1:8000/api/health", timeout=15):
    start = time.time()
    print("⏳ Waiting for FastAPI backend server to respond...")
    while time.time() - start < timeout:
        try:
            with urllib.request.urlopen(url) as response:
                if response.status == 200:
                    print("✅ FastAPI Backend is live at http://127.0.0.1:8000")
                    return True
        except Exception:
            time.sleep(0.5)
    print("⚠️ Backend server response timeout. Continuing...")
    return False

def wait_for_frontend(url="http://localhost:3000", timeout=15):
    start = time.time()
    print("⏳ Waiting for React Vite frontend server to respond...")
    while time.time() - start < timeout:
        try:
            with urllib.request.urlopen(url) as response:
                if response.status in (200, 304):
                    print("✅ React Frontend is live at http://localhost:3000")
                    return True
        except Exception:
            time.sleep(0.5)
    return False

def main():
    print_banner()

    # 1. Verify ML Model
    try:
        check_and_train_model()
    except Exception as e:
        print(f"⚠️ Error preparing ML model: {e}")

    # 2. Start FastAPI Backend Subprocess
    print("\n🚀 Starting FastAPI Backend Server...")
    backend_cmd = [sys.executable, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", "8000"]
    backend_process = subprocess.Popen(backend_cmd, cwd=BACKEND_DIR)

    # 3. Start React Vite Frontend Subprocess
    print("🚀 Starting React Vite Frontend Server...")
    if sys.platform == "win32":
        frontend_cmd = ["cmd.exe", "/c", "npm run dev"]
    else:
        frontend_cmd = ["npm", "run", "dev"]

    frontend_process = subprocess.Popen(frontend_cmd, cwd=FRONTEND_DIR)

    # 4. Wait for readiness
    wait_for_backend()

    print("\n" + "=" * 65)
    print(" 🎉 MindCare AI Prototype is fully running!")
    print(" 🌐 Access application at: http://localhost:3000")
    print(" 💡 Press Ctrl+C in this terminal to stop both servers.")
    print("=" * 65 + "\n")

    # 5. Automatically open browser
    try:
        webbrowser.open("http://localhost:3000")
    except Exception:
        pass

    # 6. Keep processes running until Ctrl+C interrupt
    try:
        while True:
            time.sleep(1)
            # Check if any process terminated unexpectedly
            if backend_process.poll() is not None:
                print("⚠️ Backend process stopped unexpectedly.")
                break
            if frontend_process.poll() is not None:
                print("⚠️ Frontend process stopped unexpectedly.")
                break
    except KeyboardInterrupt:
        print("\n🛑 Shutting down MindCare AI servers...")
    finally:
        print("Cleaning up processes...")
        if backend_process:
            backend_process.terminate()
            try:
                backend_process.wait(timeout=3)
            except Exception:
                backend_process.kill()

        if frontend_process:
            frontend_process.terminate()
            try:
                frontend_process.wait(timeout=3)
            except Exception:
                frontend_process.kill()

        print("✨ Goodbye! Both backend and frontend have been safely stopped.")

if __name__ == "__main__":
    main()
