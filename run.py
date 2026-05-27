import uvicorn
import os
import sys

def main():
    print("=" * 60)
    print("   INTELLIGENT SUDOKU SOLVER AGENT - STARTING BACKEND SERVER   ")
    print("=" * 60)
    print("Starting Uvicorn server on http://127.0.0.1:8000 ...")
    print("Open this URL in your web browser to access the Sudoku Solver!")
    print("Press Ctrl+C to stop the server.")
    print("=" * 60)
    
    try:
        uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
    except KeyboardInterrupt:
        print("\nStopping Sudoku Solver server...")
    except Exception as e:
        print(f"\nError occurred while starting the server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
