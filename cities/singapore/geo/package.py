"""Build the separately downloadable Singapore survey in a reproducible order."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZipInfo, ZIP_STORED, ZIP_DEFLATED

root = Path(__file__).resolve().parents[3]


def entry(pack, name, data):
    info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    compression = ZIP_STORED if name.endswith(('.gz', '.jpg', '.png')) else ZIP_DEFLATED
    pack.writestr(info, data, compress_type=compression)


def build(target, excluded):
    paths = json.loads((root / 'cities/singapore/geo/distribution.json').read_text(encoding='utf-8'))
    if paths != sorted(set(paths)):
        raise ValueError('cities/singapore/geo/distribution.json must contain unique, sorted paths')
    discard = {'cities/singapore/' + name for name in excluded}
    paths = [path for path in paths if path not in discard]
    listing = []
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        archive = Path(temp) / 'Singapore-Data.zip'
        with ZipFile(archive, 'w') as pack:
            for key in paths:
                p = root / key
                if (key.split('/')[0] not in ('geo', 'art', 'src', 'test', 'cities')
                        or p.resolve() != p or p.relative_to(root).as_posix() != key
                        or any(v.startswith('.') for v in p.relative_to(root).parts)
                        or p.suffix not in ('.mjs', '.js', '.json', '.py', '.md', '.jpg', '.png', '.gz', '.npz')):
                    raise ValueError('Invalid distribution path: ' + key)
                if key == 'cities/singapore/geo/distribution.json':
                    data = (json.dumps(paths, indent=2) + '\n').encode()
                else:
                    data = p.read_bytes()
                listing.append(hashlib.sha256(data).hexdigest() + '  ' + key)
                entry(pack, key, data)
            entry(pack, 'SHA256SUMS', ('\n'.join(listing) + '\n').encode())
            entry(pack, 'README.md', (root / 'cities/singapore/geo/SOURCES.md').read_bytes().replace(
                b'](RESERVOIRS.md)', b'](cities/singapore/geo/RESERVOIRS.md)'))
        with ZipFile(archive, 'r') as pack:
            scratch = Path(temp) / 'roundtrip'
            # Reading every member also verifies its CRC.
            pack.extractall(scratch)
            subprocess.run([sys.executable, 'cities/singapore/geo/features.py', '--name', 'Jewel', '--out', 'jewel.geojson'],
                           cwd=scratch, check=True, stdout=subprocess.DEVNULL)
            features = json.loads((scratch / 'jewel.geojson').read_text())['features']
            if not any(f['properties']['name'] == 'Jewel Changi Airport' and
                       f['geometry']['type'] == 'Polygon' for f in features):
                raise ValueError('Jewel absent from exported survey')
            output = subprocess.check_output(['node', 'test/sg-data.mjs', '^Jewel Changi Airport$'],
                                             cwd=scratch, text=True)
            if 'Jewel Changi Airport' not in output:
                raise ValueError('Node reader did not find Jewel Changi Airport')
        archive.replace(target)
    print(len(listing), 'map files,', target.stat().st_size, 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', nargs='?', default=root / 'Singapore-Data.zip', type=Path)
    parser.add_argument('--exclude', action='append', default=[])
    args = parser.parse_args()
    build(args.output.resolve(), args.exclude)
