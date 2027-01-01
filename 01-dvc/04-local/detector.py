"""Compatibility entry point for the workshop."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from shared.detector import features, predict
