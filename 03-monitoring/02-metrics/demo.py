"""Compatibility entry point for the workshop."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))
from shared.demo import main

if __name__ == "__main__":
    main()
