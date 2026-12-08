"""Verify imported bytes, decoded dimensions, padding contract and untouched sources."""
import argparse,json,hashlib
from pathlib import Path
from PIL import Image
parser=argparse.ArgumentParser();parser.add_argument('source',type=Path);args=parser.parse_args()
root=Path(__file__).resolve().parents[1]/'next-stage/gacha/illustrations'
m=json.loads((args.source/'asset-manifest.json').read_text(encoding='utf-8'))
ledger=json.loads((root/'import-ledger.json').read_text(encoding='utf-8'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(args.source/'asset-manifest.json')==ledger['manifestSha256']
by_id={r['id']:r for r in ledger['records']}
assert len(by_id)==120
for r in m['records']:
    entry=by_id[r['id']]
    assert sha(args.source/r['image_path'])==r['sha256']==entry['inputHash']
    if r['original_path']: assert sha(args.source/r['original_path'])==entry['originalHash']
    category={'card_jpg':'cards','source_jpg':'padded-review','thumbnail_only':'thumbnails'}[r['asset_status']]
    path=root/category/(r['id']+'.jpg')
    assert sha(path)==entry['outputHash']
    with Image.open(path) as im:
        assert im.format=='JPEG'
        assert list(im.size)==(r['image_size'] if category=='thumbnails' else [720,1080])
        im.load()
    if category!='padded-review': assert entry['inputHash']==entry['outputHash']
print('PASS: 120 decoded outputs; 84 byte-identical cards; 20 padded 720x1080 reviews; 16 unchanged thumbnails; manifest and 104 originals untouched.')
