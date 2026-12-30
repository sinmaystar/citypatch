"""Read Xi'an road and railway elevations with the Python standard library."""
import argparse
import gzip
import json
from pathlib import Path
import struct


def unpack(source):
    data = gzip.decompress(Path(source).read_bytes())
    offset = 0

    def take(fmt):
        nonlocal offset
        values = struct.unpack_from("<" + fmt, data, offset)
        offset += struct.calcsize("<" + fmt)
        return values

    magic, ways, stops, passages, profiles = take("4sIIII")
    if magic != b"XRB1":
        raise ValueError("Unknown roadbed version")
    stations = dict(take("id") for _ in range(stops))
    yield dict(ways=ways, profiles=profiles, station_heights=stations, passages=passages)
    for _ in range(profiles):
        index, n, hubs, x, z, a, b, ramp = take("IHHiiiiI")
        starts = take(str(n) + "H")
        if n % 2:
            take("2x")
        heights = take(str(starts[-1] + 1) + "f")
        links = {}
        for _ in range(hubs):
            i, size = take("HH")
            links[i] = [take("IHH") for _ in range(size)]
        yield dict(index=index, endpoints=[x/8, z/8, a/8, b/8], ramp=bool(ramp),
                   starts=starts, offsets=heights, landings=links)
    if offset != len(data):
        raise ValueError("Unexpected data after the last road")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--way", type=int, help="select a runtime way index")
    parser.add_argument("--all", action="store_true", help="print one record per line")
    args = parser.parse_args()
    records = unpack(Path(__file__).with_name("roadbeds.gz"))
    header = next(records)
    found = False
    total = samples = hubs = 0
    for record in records:
        total += 1
        samples += len(record["offsets"])
        hubs += len(record["landings"])
        if args.all or record["index"] == args.way:
            print(json.dumps(record))
            found = True
    if args.way is not None and not found:
        parser.error("No raised road with this runtime index")
    if not args.all and args.way is None:
        print(json.dumps(dict(header, decoded=total, samples=samples, landings=hubs)))
