"""Check the published travel manifest, chapter order and subtitle pairing."""
import json,re,sys
from pathlib import Path
file=Path(sys.argv[1] if len(sys.argv)>1 else "Hen-Nhau-O-Sai-Gon-v6.html")
html=file.read_text()
def data(name):
    return json.loads(re.search(r"^const "+name+r"=(.+);$",html,re.M)[1])
places,stops,legs,cues,en=map(data,["places4","stops4","legs4","cues","englishLines"])
visits=[row[3] for i,row in enumerate(stops) if i==0 or row[3]!=stops[i-1][3]]
assert len(places)==len(set(visits))==len(visits)==35
assert set(places)==set(visits)
assert len(stops)==81 and all(a[0]<b[0] for a,b in zip(stops,stops[1:]))
assert len(cues)==len(en)==67
assert legs[0]["a"]==0 and legs[-1]["b"]==600
assert all(a["b"]==b["a"] for a,b in zip(legs,legs[1:]))
assert all(a["loc"] in places for a in legs)
print("OK: 35 unique stops, 81 scene markers, 67 bilingual cue pairs, continuous 10-minute timeline")
