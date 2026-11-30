"""Regression checks for editorial invariants, safe rendering and static output."""
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import unittest
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

import build
from rendering import link_hotels
from typography import keep_word_pairs


class PageAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.assets = [], [], []
        self.anchor_depth = 0
        self.nested_links = False
        self.headings = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'h1':
            self.headings += 1
        if tag == 'a':
            self.nested_links |= self.anchor_depth > 0
            self.anchor_depth += 1
            self.links.append(attrs.get('href', ''))
        if tag in ('img', 'script'):
            self.assets.append(attrs.get('src', ''))
        if tag == 'link' and attrs.get('rel') in ('stylesheet', 'icon'):
            self.assets.append(attrs['href'])

    def handle_endtag(self, tag):
        if tag == 'a':
            self.anchor_depth -= 1


class SiteTests(unittest.TestCase):
    def test_root_defaults_to_english(self):
        root = (build.DIST / 'index.html').read_text()
        self.assertEqual(root, (build.DIST / 'en/index.html').read_text())
        self.assertIn('<html lang="en"', root)

    def test_safe_rich_copy(self):
        self.assertEqual(build.rich('<em>Light</em><br><script>x</script>'),
                         '<em>Light</em><br>&lt;script&gt;x&lt;/script&gt;')

    def test_links_do_not_nest_or_change_controls(self):
        source = '<p>Hilton Tel Aviv</p><a href="/">Hilton</a><button>Hilton</button>'
        result = link_hotels(source, 'https://example.com/')
        self.assertEqual(result.count('hotel-mention'), 1)
        self.assertIn('<button>Hilton</button>', result)

    def test_final_pairs_across_inline_markup(self):
        result = keep_word_pairs('<p>Celebrate with <em>our friends</em>.</p>')
        self.assertIn('our&nbsp;friends', result)
        self.assertIn('<em>', result)
        self.assertIn('<br>', keep_word_pairs('<h2>First line<br>Second line</h2>'))

    def test_names_stay_together_in_prose_and_links(self):
        cases = (
            ('Любавичского Рэбе', 'Любавичского&nbsp;Рэбе'),
            ('Ирины Винер', 'Ирины&nbsp;Винер'),
            ('Lubavitcher Rebbe', 'Lubavitcher&nbsp;Rebbe'),
            ('Irina Viner', 'Irina&nbsp;Viner'),
            ('Chaya Mushka', 'Chaya&nbsp;Mushka'),
            ('הרבי מליובאוויטש', 'הרבי&nbsp;מליובאוויטש'),
            ('אירינה וינר', 'אירינה&nbsp;וינר'),
            ('חיה מושקא', 'חיה&nbsp;מושקא'),
        )
        for name, expected in cases:
            with self.subTest(name=name):
                result = keep_word_pairs(f'<p>About {name}, with more text here.</p>')
                self.assertIn(expected, result)
        source = '<p>О наследии <em>Любавичского</em> Рэбе, о других событиях.</p>'
        self.assertIn('<em>Любавичского</em>&nbsp;Рэбе', keep_word_pairs(source))
        source = '<p>Школа <a href="/school">Хая Мушка</a> и другие инициативы.</p>'
        self.assertIn('<a href="/school">Хая&nbsp;Мушка</a>', keep_word_pairs(source))
        source = '<head><title>Irina Viner</title></head><script>"Irina Viner"</script>'
        self.assertEqual(keep_word_pairs(source), source)

    def test_event_and_calendar(self):
        event = build.read_json('event.json')
        start = datetime.fromisoformat(event['start']).replace(tzinfo=ZoneInfo(event['timezone']))
        self.assertEqual(build.date_labels(start, 'ru'), ('10 декабря', '10 декабря 2026', 'Четверг'))
        calendar = (build.DIST / 'assets/hanukkah-2026.ics').read_bytes()
        self.assertIn(b'DTSTART:20261210T160000Z\r\n', calendar)
        self.assertTrue(all(len(line) <= 75 for line in calendar.split(b'\r\n')))
        self.assertNotIn(b'DTEND', calendar)

    def test_locales_and_static_integrity(self):
        build.validate_copy(build.read_json('content.json'))
        for lang in build.LOCALES:
            with self.subTest(lang=lang):
                source = (build.DIST / lang / 'index.html').read_text()
                audit = PageAudit()
                audit.feed(source)
                self.assertEqual(audit.headings, 1)
                self.assertEqual(len(audit.ids), len(set(audit.ids)))
                self.assertFalse(audit.nested_links)
                self.assertNotIn('\u2014', source)
                self.assertNotIn('\u00b7', source)
                self.assertIn(f'dir="{"rtl" if lang == "he" else "ltr"}"', source)
                for href in audit.links:
                    if href.startswith('#'):
                        self.assertIn(href[1:], audit.ids)
                for asset in audit.assets:
                    if asset.startswith('/'):
                        self.assertTrue((build.DIST / urlsplit(asset).path.lstrip('/')).is_file(), asset)

    def test_localized_invitation_matches_landing_title(self):
        expected = {"ru": "ХАНУКА", "en": "HANUKKAH", "he": "חנוכה"}
        for lang, word in expected.items():
            source = (build.DIST / lang / 'index.html').read_text()
            self.assertIn(f'<span class="letter-title">{word}</span>', source)
            self.assertIn(f'<span class="hero-word">{word}</span>', source)
            if lang == "ru":
                visible = re.sub(r'<[^>]+>', '', source)
                self.assertNotRegex(visible, r'(?i)Hanukkah|Hilton|Tel Aviv')
                self.assertIn('Хилтон', visible)
            self.assertNotRegex(source, r'[☰✧✳◡≋＋]')
        linked = link_hotels('<p>Хилтон Тель-Авив</p>', 'https://example.com/')
        self.assertEqual(linked.count('hotel-mention'), 1)
        self.assertIn('>Хилтон Тель-Авив</a>', linked)

    def test_inline_code_survives_typographic_processing(self):
        source = '<script>if (a && b < 4) { window.ready = true; }</script><style>a::after{content:"&"}</style>'
        self.assertEqual(keep_word_pairs(link_hotels(source, 'https://example.com/')), source)

    def test_readable_without_animation_or_font_callbacks(self):
        css = (build.DIST / 'style.css').read_text()
        typography = (build.DIST / 'typography.css').read_text()
        self.assertNotRegex(css, r'\.js-reveal[^{}]*:not\(\.visible\)\s*\{[^}]*opacity:\s*0')
        self.assertNotIn('html.typography-pending', typography)
        self.assertNotIn('font-display: block', (build.DIST / 'assets/fonts.css').read_text())
        self.assertIn('html:not(.js) #mobile-nav[hidden]', css)
        for lang in build.LOCALES:
            html = (build.DIST / lang / 'index.html').read_text()
            self.assertIn('class="invitation" hidden', html)
            self.assertIn('id="program-welcome"', html)
            self.assertIn('id="dress-code"', html)
            self.assertNotIn('id="main" inert', html)

    def test_minimum_authored_font_size(self):
        for path in (build.ROOT / 'src/styles').glob('*.css'):
            values = re.findall(r'font-size:\s*([\d.]+)px', path.read_text())
            self.assertTrue(all(float(value) >= 14 for value in values), path.name)


if __name__ == '__main__':
    unittest.main()
