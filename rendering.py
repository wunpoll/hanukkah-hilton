"""Link hotel names in prose without nesting links or modifying controls."""
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import re


class HotelLinks(HTMLParser):
    VOID_TAGS = {'meta', 'link', 'img', 'br', 'hr', 'input', 'source', 'wbr'}
    EXCLUDED_TAGS = {'head', 'a', 'button', 'svg', 'script', 'style'}
    HOTEL_NAMES = re.compile(r'Хилтон Тель-Авив|Hilton Tel Aviv|הילטון תל אביב|Хилтон|Hilton|הילטון', re.IGNORECASE)

    def __init__(self, hotel_url):
        super().__init__(convert_charrefs=False)
        self.parts = []
        self.stack = []
        self.hotel_url = escape(hotel_url, quote=True)

    def handle_starttag(self, tag, attrs):
        self.parts.append(self.get_starttag_text())
        if tag not in self.VOID_TAGS:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.parts.append(self.get_starttag_text())

    def handle_endtag(self, tag):
        self.parts.append(f'</{tag}>')
        if tag in self.stack:
            position = len(self.stack) - 1 - self.stack[::-1].index(tag)
            self.stack = self.stack[:position]

    def handle_data(self, value):
        if not self.EXCLUDED_TAGS.intersection(self.stack):
            value = self.HOTEL_NAMES.sub(
                lambda match: f'<a class="hotel-mention" href="{self.hotel_url}" target="_blank" rel="noopener">{match[0]}</a>',
                value,
            )
        self.parts.append(value)

    def handle_entityref(self, name):
        self.parts.append(f'&{name};')

    def handle_charref(self, name):
        self.parts.append(f'&#{name};')

    def handle_decl(self, declaration):
        self.parts.append(f'<!{declaration}>')

    def handle_comment(self, comment):
        self.parts.append(f'<!--{comment}-->')


def link_hotels(document, hotel_url):
    parser = HotelLinks(hotel_url)
    parser.feed(document)
    parser.close()
    return ''.join(parser.parts)


def program_icon(name):
    """Inline the approved 32px artwork so its 1px stroke inherits text colour."""
    artwork = (Path(__file__).parent / "src" / "icons" / "programme" / f"{name}.svg").read_text(encoding="utf-8")
    artwork = re.sub(r"<title>.*?</title>", "", artwork, flags=re.DOTALL)
    return artwork.replace('<svg ', '<svg class="program-icon" aria-hidden="true" focusable="false" ', 1)


def icon(name):
    """Code-native line icons avoid platform-dependent symbol fonts."""
    paths = {
        "speaker": "M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",
        "speaker-off": "M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6",
        "pin": "M13.5 6.5C13.5 10 8 14.5 8 14.5S2.5 10 2.5 6.5a5.5 5.5 0 1 1 11 0ZM10 6.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
        "play": "M5.5 3.5 12.5 8 5.5 12.5Z",
        "spark": "M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",
        "menu": "M4 6H20M4 12H20M4 18H20",
        "plus": "M12 4V20M4 12H20",
        "waves": "M2 6Q5 3 8 6T14 6T20 6M2 12Q5 9 8 12T14 12T20 12M2 18Q5 15 8 18T14 18T20 18",
        "leaf": "M4 20 18 6M5 16C1 7 9 3 21 3 21 15 14 22 5 16Z",
        "cup": "M4 7H17V13A6.5 6.5 0 0 1 4 13ZM17 8H19A3 3 0 0 1 19 14H17M3 22H20M8 2V4M13 2V4",
    }
    size = 16 if name in {"pin", "play"} else 24
    return f'<svg class="line-icon" width="{size}" height="{size}" viewBox="0 0 {size} {size}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="{paths[name]}"/></svg>'
