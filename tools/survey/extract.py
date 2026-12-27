"""Select public map features from a local OSM extract. No network access."""
from collections import Counter
from gzip import GzipFile, open as gzopen
import hashlib
import json
from pathlib import Path
import osmium

FIELDS = set("""
name name:zh name:en natural water landuse leisure highway railway station
man_made waterway aeroway bridge layer lanes oneway tunnel junction width route
building building:part building:levels building:min_level height min_height
amenity tourism place surface area boundary admin_level
""".split())


def cache_features(config, source, cache):
    fingerprint = hashlib.sha256(Path(source).read_bytes()).hexdigest()
    if fingerprint != config["pbfSHA256"]:
        raise ValueError(f"OSM snapshot differs. Found {fingerprint}. Review the source before updating.")
    key = hashlib.sha256(json.dumps([fingerprint, config["projection"]], sort_keys=True).encode() +
                         Path(__file__).read_bytes()).hexdigest()[:20]
    dest = Path(cache, "features-" + key + ".jsonl.gz")
    if dest.exists():
        return dest
    dest.parent.mkdir(exist_ok=True, parents=True)
    proj = config["projection"]

    def point(loc):
        return [round((loc.lon - proj["lon"]) * proj["east"] * 8),
                round((proj["lat"] - loc.lat) * proj["north"] * 8)]

    def coords(nodes):
        return [point(n.location) for n in nodes if n.location.valid()]

    fp = osmium.FileProcessor(str(source)).with_locations().with_areas()
    counts = Counter()
    temp = dest.with_suffix(".writing")
    with GzipFile(str(temp), mode="wb", compresslevel=1, mtime=0) as out:
        def save(kind, obj, points, holes=None):
            tags = {t.k: t.v for t in obj.tags if t.k in FIELDS}
            row = [kind, obj.orig_id() if kind == "area" else obj.id, tags, points, holes]
            out.write((json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n").encode())
            counts[kind] += 1

        for obj in fp:
            tags = obj.tags
            if not len(tags):
                continue
            if obj.is_node():
                if (tags.get("natural") == "tree" or "station" in tags or
                        tags.get("highway") in ("bus_stop", "traffic_signals", "crossing") or
                        ("name" in tags and any(k in tags for k in ("place", "tourism", "railway", "amenity")))):
                    save("point", obj, point(obj.location))
            elif obj.is_way():
                if tags.get("natural") == "coastline":
                    save("shore", obj, coords(obj.nodes))
                if (any(k in tags for k in ("highway", "railway", "aeroway", "waterway")) or
                        tags.get("man_made") == "pier" or tags.get("route") == "ferry"):
                    save("way", obj, coords(obj.nodes))
            elif obj.is_area():
                if any(k in tags for k in ("building", "building:part", "natural", "landuse", "leisure",
                                           "water", "aeroway", "waterway", "man_made")):
                    for ring in obj.outer_rings():
                        save("area", obj, coords(ring), [coords(h) for h in obj.inner_rings(ring)])
    temp.replace(dest)
    print("OSM snapshot", fp.header.get("osmosis_replication_timestamp"), dict(counts))
    return dest


def features(path):
    with gzopen(path, "rt", encoding="utf8") as src:
        for line in src:
            yield json.loads(line)
