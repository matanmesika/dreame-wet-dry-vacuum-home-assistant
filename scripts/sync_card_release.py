"""Prepare a stable Dreame card release for the bundled HA integration."""
from __future__ import annotations

import argparse
import base64
import json
import re
from pathlib import Path

DOMAIN = Path('custom_components/dreame_wet_dry_vacuum')
CARD = DOMAIN / 'www/dreame-device-card.js'
DASHBOARD = DOMAIN / 'dashboard.py'
MANIFEST = DOMAIN / 'manifest.json'
VERSION = re.compile(r'v?(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\Z')
RESOURCE = re.compile(r'(?m)^RESOURCE_URL = f"\{RESOURCE_PATH\}\?v=([^"\n]+)"$')
IMAGE = re.compile(r'(?m)^const DEFAULT_H15_IMAGE = "([^"\n]*)";$')


def version(value: str) -> tuple[int, int, int]:
    match = VERSION.fullmatch(value)
    if not match:
        raise ValueError(f'Not a stable semantic version: {value!r}')
    return tuple(map(int, match.groups()))


def bundle(source: Path) -> str:
    js = (source / 'dist/dreame-device-card.js').read_text(encoding='utf-8')
    if 'customElements.define("dreame-device-card"' not in js:
        raise ValueError('Missing Dreame card element')
    matches = list(IMAGE.finditer(js))
    if len(matches) != 1:
        raise ValueError('Unexpected H15 artwork declaration')
    image = matches[0].group(1)
    if image.startswith('data:image/png;base64,'):
        data = base64.b64decode(image.partition(',')[2], validate=True)
    elif re.fullmatch(r'/(?:local/community|hacsfiles)/dreame-device-card/h15_pro_heat_app\.png(?:\?v=[0-9.]+)?', image):
        data = (source / 'dist/h15_pro_heat_app.png').read_bytes()
    else:
        raise ValueError('Unknown artwork path; review required before publishing')
    if not data.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError('Invalid PNG header')
    inline = 'data:image/png;base64,' + base64.b64encode(data).decode('ascii')
    return IMAGE.sub(lambda _: f'const DEFAULT_H15_IMAGE = "{inline}";', js)


def prepare(root: Path, source: Path, tag: str) -> dict:
    if not tag.startswith('v'):
        raise ValueError('Expected stable vX.Y.Z tag')
    desired = version(tag)
    dashboard = (root / DASHBOARD).read_text(encoding='utf-8')
    matches = list(RESOURCE.finditer(dashboard))
    if len(matches) != 1:
        raise ValueError('Unexpected resource version declaration')
    current = version(matches[0].group(1))
    manifest = json.loads((root / MANIFEST).read_text(encoding='utf-8'))
    integration = version(manifest['version'])
    if desired < current:
        raise ValueError('Refusing to downgrade the bundled card')
    bundled = bundle(source)
    if desired == current:
        if (root / CARD).read_text(encoding='utf-8') != bundled:
            raise ValueError('Published source differs from same-version bundle; review required')
        return {'changed': False, 'card_tag': tag, 'integration_version': manifest['version']}
    next_version = '.'.join(map(str, (integration[0], integration[1], integration[2] + 1)))
    manifest['version'] = next_version
    (root / CARD).write_text(bundled, encoding='utf-8')
    (root / DASHBOARD).write_text(RESOURCE.sub(lambda _: f'RESOURCE_URL = f"{{RESOURCE_PATH}}?v={tag[1:]}"', dashboard), encoding='utf-8')
    (root / MANIFEST).write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    return {'changed': True, 'card_tag': tag, 'integration_version': next_version}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path('.'))
    parser.add_argument('--source', type=Path, required=True)
    parser.add_argument('--tag', required=True)
    args = parser.parse_args()
    print(json.dumps(prepare(args.root, args.source, args.tag)))


if __name__ == '__main__':
    main()
