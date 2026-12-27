"""Blender entry point for Beach Road and the Bras Basah district."""
from pathlib import Path
import os,sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
os.environ['CITYPATCH_BEACH']='1'
import finance
