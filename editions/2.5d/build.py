"""Restore and verify the self-contained offline HTML (Python 3, no pip)."""
from pathlib import Path
import argparse,gzip,hashlib,io,json
here=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output",type=Path,default=here.parents[1]/"Hen-Nhau-O-Sai-Gon-v6.html")
out=parser.parse_args().output
manifest=json.loads((here/"manifest.json").read_text())
packed=bytearray()
for part in manifest["parts"]:
    data=(here/"parts"/part["name"]).read_bytes()
    if len(data)!=part["bytes"] or hashlib.sha256(data).hexdigest()!=part["sha256"]:
        raise SystemExit("Part does not match manifest: "+part["name"])
    packed.extend(data)
content=gzip.decompress(packed)
if hashlib.sha256(content).hexdigest()!=manifest["html_sha256"]:
    raise SystemExit("HTML checksum mismatch")
out.write_bytes(content)
print(f"{out}: {len(content):,} bytes, SHA-256 OK")
