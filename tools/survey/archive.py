"""Deterministic archive for a data-only projected city. Standard library only."""
import hashlib
from pathlib import Path
import sys
import tempfile
from zipfile import ZipInfo, ZipFile, ZIP_DEFLATED, ZIP_STORED


def archive(folder, output, regional=False, excluded=()):
    folder = Path(folder).absolute()
    target = Path(output)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        path = Path(temp) / "survey.zip"
        with ZipFile(path, "w") as package:
            listing = []
            def write(name, data):
                info = ZipInfo(name,date_time=(2026,1,1,0,0,0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                package.writestr(info,data,compress_type=ZIP_STORED if name.endswith(".gz") else ZIP_DEFLATED)
                listing.append(hashlib.sha256(data).hexdigest()+"  "+name)

            entries = ["survey.json","survey.bin.gz","stats.json","sources/region.json",
                       "sources/terrain.json","sources/README.md"]
            if regional:
                entries += ["geo/inputs.json", "geo/region.json", "geo/region.gz",
                            "geo/infill.json", "geo/infill.gz", "geo/read_infill.py",
                            "geo/roadbeds.gz", "geo/read_roadbeds.py", "geo/radiance.json",
                            "geo/piers.gz", "geo/PIERS.md",
                            "blocks/levels.gz", "blocks/read_levels.py",
                            "geo/labels.json", "geo/passage.json", "geo/airside.json", "geo/read_region.py",
                            "geo/orchards.py", "geo/courts.json", "yongning/survey.json",
                            "geo/lane_fit.json", "geo/clearance.json", "overhead/sites.json",
                            "metro/alignments.json", "metro/gates.json", "metro/read_metro.py",
                            "village/blocks.json", "village/wells.json", "village/README.md"]
            for key in entries:
                if key in excluded:
                    continue
                source = folder / key
                if (source.resolve() != source or not source.is_file() or
                        source.stat().st_size > (25*1024**2 if key.endswith(".gz") else 1024**2)):
                    raise ValueError("Invalid distribution input: "+key)
                write("README.md" if key == "sources/README.md" else key,source.read_bytes())
            write("read.py",Path(__file__).with_name("read.py").read_bytes())
            write("SHA256SUMS",("\n".join(listing)+"\n").encode())
        with ZipFile(path,"r") as package:
            if package.testzip():
                raise ValueError("Survey CRC mismatch")
        path.replace(target)


if __name__ == "__main__":
    omit = {arg.removeprefix("--exclude=") for arg in sys.argv[3:] if arg.startswith("--exclude=")}
    archive(sys.argv[1], sys.argv[2], "--regional" in sys.argv[3:], omit)
