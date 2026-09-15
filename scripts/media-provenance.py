"""Embed source origins without recompressing images; record every delivery asset."""
from pathlib import Path
import json, hashlib, struct
from xml.sax.saxutils import escape
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sources = [
    ('street', 'PNW Production', 'https://www.pexels.com/video/man-posing-and-looking-at-the-camera-7326111/', 0, 5),
    ('court', 'Tima Miroshnichenko', 'https://www.pexels.com/video/man-dribbling-a-ball-on-a-basketball-court-5586538/', 0, 9),
    ('night', 'Huu Huynh', 'https://www.pexels.com/video/a-street-with-cars-driving-under-a-bridge-at-night-17440181/', 0, 9),
    ('boxer', 'KoolShooters', 'https://www.pexels.com/video/a-man-sitting-on-the-corner-of-a-boxing-ring-after-removing-his-punching-gloves-9944596/', 19, 28),
]

def metadata(origin):
    return ('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:source>' + escape(origin) + '</dc:source><dc:rights>Temporary licensed Pexels stock study. Not a 35MM client production. https://www.pexels.com/license/</dc:rights></rdf:Description></rdf:RDF></x:xmpmeta>').encode()

def chunk(kind, data):
    return kind + struct.pack('<I', len(data)) + data + (b'\0' if len(data) % 2 else b'')

def embed(path, xmp):
    data = path.read_bytes()
    if path.suffix == '.webp':
        chunks, offset = [], 12
        while offset + 8 <= len(data):
            kind, size = data[offset:offset+4], struct.unpack('<I', data[offset+4:offset+8])[0]
            payload = data[offset+8:offset+8+size]
            if kind != b'XMP ':
                if kind == b'VP8X':
                    payload = bytes([payload[0] | 4]) + payload[1:]
                chunks.append((kind, payload))
            offset += 8 + size + size % 2
        if not any(kind == b'VP8X' for kind, _ in chunks):
            with Image.open(path) as im:
                width, height = im.size
            chunks.insert(0, (b'VP8X', bytes([4,0,0,0]) + (width-1).to_bytes(3,'little') + (height-1).to_bytes(3,'little')))
        body = b'WEBP' + b''.join(chunk(kind,payload) for kind,payload in chunks) + chunk(b'XMP ', xmp)
        path.write_bytes(b'RIFF' + struct.pack('<I',len(body)) + body)
    else:
        # Preserve the JPEG compressed scan. Strip only our old XMP segment.
        prefix = b'http://ns.adobe.com/xap/1.0/\0'
        output, offset = data[:2], 2
        while offset < len(data) and data[offset:offset+2] != b'\xff\xda':
            if data[offset] != 255:
                raise ValueError(f'Invalid JPEG metadata: {path}')
            length = int.from_bytes(data[offset+2:offset+4], 'big')
            segment = data[offset:offset+2+length]
            if not (data[offset+1] == 225 and data[offset+4:offset+4+len(prefix)] == prefix):
                output += segment
            offset += 2 + length
        payload = prefix + xmp
        path.write_bytes(output[:2] + b'\xff\xe1' + (len(payload)+2).to_bytes(2,'big') + payload + output[2:] + data[offset:])

records = []
for key, creator, url, start, end in sources:
    files = []
    for path in sorted((ROOT/'public/media').glob(key + '*')):
        if path.suffix in ('.webp', '.jpg'):
            embed(path, metadata(f'{creator}; {url}; extract of {start}-{end}s; see docs/TEMP-MEDIA-SOURCES.md'))
            with Image.open(path) as im:
                im.verify()
        files.append({'file': path.relative_to(ROOT).as_posix(), 'bytes': path.stat().st_size, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
    records.append({'key': key, 'status': 'temporary', 'creator': creator, 'source': url, 'licence': 'https://www.pexels.com/license/', 'range_seconds': [start,end], 'files': files})
(ROOT/'assets/media-provenance.json').write_text(json.dumps({'description': 'Licensed temporary footage and un-recompressed frame derivatives. Origins embedded as XMP in all delivery rasters.', 'assets': records}, indent=2), encoding='utf-8')
print(f'{len(records)} sources; {sum(len(r["files"]) for r in records)} files recorded')
