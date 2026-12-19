"""Check the release planner without network access or Home Assistant."""
import base64
import json
import runpy
import tempfile
import unittest
from pathlib import Path

mod = runpy.run_path(str(Path(__file__).parents[1] / 'scripts/sync_card_release.py'))
prepare = mod['prepare']
CARD, DASHBOARD, MANIFEST = (mod[k] for k in ('CARD', 'DASHBOARD', 'MANIFEST'))
PNG = b'\x89PNG\r\n\x1a\nexample'
JS = 'const DEFAULT_H15_IMAGE = "/local/community/dreame-device-card/h15_pro_heat_app.png?v=1.2.7";\ncustomElements.define("dreame-device-card", Card);\n'


class SyncCardTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root, self.source = Path(tmp.name) / 'integration', Path(tmp.name) / 'card'
        (self.root / CARD).parent.mkdir(parents=True)
        (self.source / 'dist').mkdir(parents=True)
        (self.source / 'dist/dreame-device-card.js').write_text(JS)
        (self.source / 'dist/h15_pro_heat_app.png').write_bytes(PNG)
        (self.root / DASHBOARD).write_text('RESOURCE_URL = f"{RESOURCE_PATH}?v=1.3.0"\n')
        (self.root / MANIFEST).write_text(json.dumps({'version': '0.2.4', 'domain': 'dreame_wet_dry_vacuum'}))
        (self.root / CARD).write_text(JS.replace('/local/community/dreame-device-card/h15_pro_heat_app.png?v=1.2.7', 'data:image/png;base64,' + base64.b64encode(PNG).decode()))

    def test_same_version_is_idempotent(self):
        self.assertEqual(prepare(self.root, self.source, 'v1.3.0'), {'changed': False, 'card_tag': 'v1.3.0', 'integration_version': '0.2.4'})

    def test_upgrade_patches_integration_and_cache(self):
        result = prepare(self.root, self.source, 'v1.4.0')
        self.assertEqual(result['integration_version'], '0.2.5')
        self.assertIn('v=1.4.0', (self.root / DASHBOARD).read_text())
        self.assertEqual(json.loads((self.root / MANIFEST).read_text())['domain'], 'dreame_wet_dry_vacuum')
        self.assertIn('data:image/png;base64,', (self.root / CARD).read_text())
        self.assertNotIn('/local/', (self.root / CARD).read_text())
        self.assertFalse(prepare(self.root, self.source, 'v1.4.0')['changed'])

    def test_reject_invalid_or_older_tag(self):
        for tag in ['v1.3.1-beta.1', 'v1.2.9', 'v01.3.0', '1.4.0']:
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                prepare(self.root, self.source, tag)

    def test_reject_drift(self):
        (self.root / CARD).write_text('unexpected')
        with self.assertRaisesRegex(ValueError, 'differs'):
            prepare(self.root, self.source, 'v1.3.0')

    def test_reject_unrecognized_asset(self):
        (self.source / 'dist/dreame-device-card.js').write_text(JS.replace('/local/community/dreame-device-card/h15_pro_heat_app.png?v=1.2.7', 'https://example.org/image.png'))
        with self.assertRaisesRegex(ValueError, 'artwork path'):
            prepare(self.root, self.source, 'v1.4.0')
