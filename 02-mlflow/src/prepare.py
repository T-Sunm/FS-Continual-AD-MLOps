"""Compatibility entry point for the workshop."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from shared.prepare import main

if __name__ == "__main__":
    main("data/raw")
