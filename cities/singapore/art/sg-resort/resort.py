"""Run with Blender 5: --background --factory-startup --python resort.py -- --preview.
--final produces high resolution Cycles comparisons. No switch only packs the game.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *
from hotel import build_hotel
from lift import build_lifts
build_hotel()
build_lifts()
if (folder/'skypark.py').exists():
    from skypark import build_skypark
    build_skypark()
if (folder/'galleria.py').exists():
    from galleria import build_galleria
    build_galleria()
from ambient import bake
export('draft' if '--draft' in sys.argv else 'sands',None if '--fast' in sys.argv else bake)
if '--preview' in sys.argv or '--final' in sys.argv:
    from render import photograph
    photograph()
