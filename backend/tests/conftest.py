import os
import sys

# Testy importují server.py z nadřazené složky
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
