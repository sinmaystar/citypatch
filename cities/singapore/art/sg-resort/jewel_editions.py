"""Separate optional play scenery from the airport's packed Blender export."""
import json
import re

def split(source):
    lines=source.read_text().splitlines()
    header=lines[0]
    records={line[13:line.index('=')]:json.loads(line.partition('=')[2]) for line in lines[1:]}

    def save(path,items):
        tmp=path.with_suffix('.new')
        tmp.write_text(header+'\n'+''.join('export const '+key+'='+json.dumps(value,separators=(',',':'),ensure_ascii=False)+'\n' for key,value in items.items()))
        tmp.replace(path)

    def take(key,predicate):
        selected=[]
        keep=[]
        for row in records[key]:
            (selected if predicate(row) else keep).append(row)
        records[key]=keep
        return selected

    rides={
        'skytrain':(
            lambda row:row[0].startswith(('Carbody / ','Cabins / ','CarLights / ','CarProps / ')),
            lambda row:row[-1]=='rail-lift' or ('skytrain' in row[0].lower() and not row[0].startswith('MRT'))),
        'canopy-puzzle':(
            lambda row:' • finger board ' in row[0],
            lambda row:row[0] in ('HEDGE  MAZE','WAY  OUT') or re.match(r'^0[123] +THE ',row[0])),
    }
    for name,(mesh,sign) in rides.items():
        geometry=take('geometry',mesh)
        if geometry:
            # A dynamically loaded layer decodes these small pieces on mount.
            # The main site's geometry export uses the startup packet.
            part={'palette':records['palette'],'parts':geometry,'signs':take('signs',sign)}
            if name=='skytrain':
                part['route']=records['site'].pop('skytrain')
            for row in part['signs']:
                if row[-1]=='rail-lift':
                    row[-1]='way'
            save(source.with_name(name+'.js'),part)
        elif source.with_name(name+'.js').exists() and name=='skytrain' and 'skytrain' in records['site']:
            raise ValueError('Skytrain centreline exported without car geometry')

    for row in records['signs']:
        if row[0]=='MRT   •   Skytrain':
            row[0]='MRT'
    save(source,records)
