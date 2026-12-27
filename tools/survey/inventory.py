"""Verify a shipped edition without extracting or running downloaded code."""
import hashlib
import json
from pathlib import PurePosixPath
import stat
import sys
from zipfile import ZipFile


def verify(path, city, survey, excluded):
    with ZipFile(path) as package:
        names = set()
        base = "cities/" + city + "/"
        for item in package.infolist():
            name = item.filename
            member = PurePosixPath(name)
            local = name.removeprefix(base)
            if (name in names or name != member.as_posix() or member.is_absolute()
                    or any(p.startswith(".") for p in member.parts) or "\\" in name
                    or stat.S_ISLNK(item.external_attr >> 16) or item.is_dir()):
                raise ValueError("Invalid or duplicate archive path: " + name)
            if name.startswith("cities/") and not name.startswith(base):
                raise ValueError("Foreign city in survey: " + name)
            if "plugins" in member.parts or local == "map.json" or local in excluded:
                raise ValueError("Gameplay file in survey: " + name)
            names.add(name)
        prefix = "" if "survey.bin.gz" in names else base
        notes = ["geo/features.py", "geo/SOURCES.md"] if prefix else [
            "read.py", "survey.json", "sources/region.json", "sources/terrain.json"]
        for name in ["README.md", *(prefix + name for name in notes)]:
            if not package.read(name):
                raise ValueError("Empty survey source: " + name)
        remaining = names - {"SHA256SUMS"}
        rows = package.read("SHA256SUMS").decode().splitlines()
        for line in rows:
            expected, entry = line.split("  ", 1)
            if entry not in remaining or hashlib.sha256(package.read(entry)).hexdigest() != expected:
                raise ValueError("Invalid survey checksum: " + entry)
            remaining.remove(entry)
        if remaining - ({"README.md"} if prefix else set()):
            raise ValueError("Missing survey checksums: " + str(sorted(remaining)))
        if hashlib.sha256(package.read(prefix + "survey.bin.gz")).hexdigest() != survey:
            raise ValueError("Wrong survey for " + city)
        stats = json.loads(package.read("stats.json")) if "stats.json" in names else {}
        return dict(files=len(names), checksums=len(rows), stats=stats)


if __name__ == "__main__":
    print(json.dumps(verify(*sys.argv[1:4], set(sys.argv[4:]))))
