"""Read Xi'an estimated building heights using the Python standard library."""
import argparse
import gzip
import json
from pathlib import Path
import struct


def unpack(path):
    data = gzip.decompress(path.read_bytes())
    tag, count, _, roofs = struct.unpack_from("<4sIII", data)
    if tag != b"XBL1" or len(data) != 16 + 2*count + 4*roofs:
        raise ValueError("Incompatible building levels")
    heights = struct.unpack_from(f"<{count}H", data, 16)
    order = struct.unpack_from(f"<{roofs}I", data, 16+2*count)
    special = set(order)
    if len(special) != roofs or any(i >= count or heights[i] == 0 for i in order):
        raise ValueError("Invalid roof index")
    for i, h in enumerate(heights):
        yield {"index": i, "estimated_m": h/10 if h else None, "secondary": i in special}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--all", action="store_true", help="emit one record per footprint")
    args = parser.parse_args()
    count = estimated = roofs = 0
    for record in unpack(Path(__file__).with_name("levels.gz")):
        if args.all:
            print(json.dumps(record))
        count += 1
        estimated += record["estimated_m"] is not None
        roofs += record["secondary"]
    if not args.all:
        print(json.dumps(dict(footprints=count, estimated=estimated, secondary=roofs)))
