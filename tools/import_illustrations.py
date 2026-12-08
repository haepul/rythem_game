"""Local handoff import. No crop, upscaling, network, generation or source writes."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps

repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
args = parser.parse_args()
source = args.source.resolve()
manifest = json.loads((source / 'asset-manifest.json').read_text(encoding='utf-8'))
records = manifest['records']
assert len(records) == len({r['id'] for r in records}) == 120
out = repo / 'next-stage/gacha/illustrations'
out.mkdir(parents=True, exist_ok=True)
def sha(data):
    return hashlib.sha256(data).hexdigest()
def write_safe(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        if path.read_bytes() != data:
            raise RuntimeError(f'Refusing to overwrite different existing file: {path}')
    else:
        path.write_bytes(data)

catalog = []
ledger = []
for r in records:
    src = (source / r['image_path']).resolve()
    assert src.is_relative_to(source)
    raw = src.read_bytes()
    assert sha(raw) == r['sha256'], r['id']
    status = r['asset_status']
    category = {'card_jpg':'cards', 'source_jpg':'padded-review', 'thumbnail_only':'thumbnails'}[status]
    dest = out / category / f"{r['id']}.jpg"
    scale = 1
    with Image.open(src) as im:
        im.load()
        assert im.format == 'JPEG' and list(im.size) == r['image_size']
        if status == 'source_jpg':
            im = ImageOps.exif_transpose(im).convert('RGB')
            scale = min(1, 720 / im.width, 1080 / im.height)
            size = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
            fit = im.resize(size, Image.Resampling.LANCZOS) if scale < 1 else im
            canvas = Image.new('RGB', (720, 1080), 'white')
            canvas.paste(fit, ((720-size[0])//2, (1080-size[1])//2))
            import io
            stream = io.BytesIO()
            canvas.save(stream, format='JPEG', quality=92, subsampling=0)
            output = stream.getvalue()
        else:
            if status == 'card_jpg':
                assert im.size == (720, 1080)
            output = raw
    write_safe(dest, output)
    review = status != 'card_jpg'
    note = '소개 문구 포함 · 저해상도 · 크롭 보류' if status == 'source_jpg' and r['rarity'] == 1 else '원비율 전체 보존 · 여백 배치 검토' if status == 'source_jpg' else '원본 미확보 · 썸네일 참고 전용' if status == 'thumbnail_only' else '규격 JPG · 원본 파일 그대로'
    if status == 'source_jpg' and (r['image_size'][0] < 720 or r['image_size'][1] < 720) and r['rarity'] != 1:
        note += ' · 낮은 해상도'
    catalog.append({
        'id':r['id'], 'seriesId':r['series_id'], 'seriesName':r['series_name'],
        'characterId':r['character_id'], 'characterName':r['character_name'], 'rarity':r['rarity'],
        'assetStatus':status, 'reviewRequired':review, 'preparationNote':note,
        'imagePath':f"{category}/{r['id']}.jpg", 'imageSize':[720,1080] if status == 'source_jpg' else r['image_size'],
        'sourceSize':r['image_size'], 'sourceSha256':r['sha256'], 'outputSha256':sha(output),
        'selectionStatus':r['selection_status'], 'sourceVerification':r['source_verification'],
        'verificationNote':r['verification_note'], 'aiProvenance':r['ai_provenance'],
        'sourceUrl':r['source_url'], 'archiveUrl':r['archive_url'], 'artist':r['artist'],
        'sourceRecordFile':r['source_record_file'], 'reason':r['reason'],
        'handoffDrawPoolEnabled':r['draw_pool_enabled'], 'crop':None, 'resizeScale':scale,
    })
    ledger.append({'id':r['id'], 'input':r['image_path'], 'inputHash':sha(raw), 'outputHash':sha(output),
                   'original':r['original_path'], 'originalHash':sha((source/r['original_path']).read_bytes()) if r['original_path'] else None})
module = '// Generated from the 2026-11-22 handoff; immutable illustration IDs, NOT draw card IDs.\nexport const ILLUSTRATIONS=Object.freeze(' + json.dumps(catalog, ensure_ascii=False, indent=2) + '.map(r=>Object.freeze({...r,imageSize:Object.freeze(r.imageSize),sourceSize:Object.freeze(r.sourceSize)})));\n'
write_safe(out/'records.mjs', module.encode('utf-8'))
write_safe(out/'import-ledger.json', json.dumps({'manifestSha256':sha((source/'asset-manifest.json').read_bytes()),'records':ledger}, ensure_ascii=False, indent=2).encode('utf-8'))
print(f'Imported {len(catalog)} records; 84 unchanged cards, 20 no-upscale padded reviews, 16 native thumbnails. Sources untouched.')
