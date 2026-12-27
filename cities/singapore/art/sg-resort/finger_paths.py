"""Shared layout for the miniature mazes on Jewel's three plaques.
Running this module also emits the game graph in screen row order.
Each bit marks a door, starting on the right and proceeding clockwise.
"""
from pathlib import Path
from random import Random
import json

NX,NY=7,6
def passages(number):
    seed=Random(547+number*317)
    seen=set();doors=set()
    def search(x,y):
        seen.add((x,y))
        for dx,dy in seed.sample([(1,0),(-1,0),(0,1),(0,-1)],4):
            u=x+dx;v=y+dy
            if u<0 or u>=NX or v<0 or v>=NY or (u,v) in seen:continue
            doors.add((x+u,y+v))
            search(u,v)
    search(0,0)
    assert len(seen)==NX*NY and len(doors)==NX*NY-1
    return doors

def graph(i):
    doors=passages(i)
    out=[]
    for y in reversed(range(NY)):
        for x in reversed(range(NX)):
            out.append(sum(1<<j for j,(u,v) in enumerate([(-1,0),(0,-1),(1,0),(0,1)]) if (2*x+u,2*y+v) in doors))
    return out

if __name__=='__main__':
    path=Path(__file__).with_name('finger-maze.json')
    path.write_text(json.dumps([graph(i) for i in range(3)],separators=(',',':'))+'\n')
