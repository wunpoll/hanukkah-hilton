HANUKKAH 2026: HILTON TEL AVIV

Independent website redesign. The original hanukkahhilton2026.ru was not modified.

Published origin:
https://hanukkah-hilton-2026-evening.jurenites.chatgpt.site
OpenAI Sites project: appgprj_6aff0438e03c819187763b24d61644c5

IMPLEMENTATION
Static HTML, CSS and JavaScript generated with Python standard-library tooling. No CMS, framework, backend, analytics or tracking.
All fonts and visual assets are local. Serve dist/ from any static web host.
The default page is Russian. /ru/, /en/, /he/ are independent, fully rendered pages.
The Hebrew page uses RTL layout. Hebrew copy is an initial translation for editorial review.

EDITING
content.json contains the three language versions.
event.json centralizes dates, contacts, official links and verified historical venues.
Templates are in templates/. build.py renders the pages and generates the calendar,
cache-busted assets, sitemap and robots.txt. generate.py is the public build entry point.
Run: python3 generate.py
Edit CSS in src/styles/ and JavaScript feature files in src/scripts/.
Do not edit generated dist HTML, CSS or JavaScript. Original assets remain in dist/assets/.
Checks: python3 -m unittest discover -s tests -v
JavaScript syntax: node --check dist/app.js
Preview: python3 -m http.server 4317 --bind 127.0.0.1 --directory dist
Hosting identity: .openai/hosting.json. Preserve project_id when publishing changes.

EVENT DETAILS
User explicitly confirmed the current website as the authority:
Thursday, 10 December 2026, 18:00 Asia/Jerusalem.
Hilton Tel Aviv, 205 HaYarkon Street, Independence Park, Tel Aviv, Israel.
Israel contact: +972 50-770-7812.
International contact: +7 (906) 099-00-99.
The invitation JPEG had a different time and Israeli contact; those were not used.
Calendar: 2026-12-10 16:00 UTC = 18:30 Tel Aviv; no end time was supplied or invented.
The event room, precise meeting point, parking conditions and attendance arrangements
remain subject to confirmation with the organisers. The pages say this explicitly.
No ticket sales, checkout, fabricated guest lists or invented event times.

CONTENT AND ASSET SOURCES
Original supplied HTML and adjacent assets:
/Users/alexanderilivanov/Downloads/Hanukkah 2026 · Hilton Tel Aviv.html
/Users/alexanderilivanov/Downloads/Hanukkah 2026 · Hilton Tel Aviv_files
Dubai 2022, Baku 2022 and Moscow 2023 photography and VERA Group / STMEGI marks
were copied from that supplied folder. New photos and videos can be added later.
Figma reference: https://www.figma.com/design/fPBXkhnZJ488HN87A2lHHp/hanukkahhilton2026?node-id=0-1
The Figma metadata confirms an imported version of the same original content.
The new composition is a redesign, not a pixel-for-pixel implementation.

Hotel location and facilities, checked 19 November 2026:
https://www.hilton.com/en/hotels/tlvhitw-hilton-tel-aviv/
https://www.hilton.com/en-gb/hotels/tlvhitw-hilton-tel-aviv/hotel-location/
Hotel photograph supplied by Hilton's public hotel page, with visible credit:
https://assets.hiltonstatic.com/hilton-asset-cache/image/upload/c_fill,w_1600,h_1000,q_85,f_jpg,g_auto/Imagery/Property%20Photography/MultiBrand/MultiHotel/Hilton_pool_1.jpg

Seventh night of Hanukkah, 10 December 2026:
https://www.chabad.org/holidays/chanukah/article_cdo/aid/103929/jewish/Hanukkah-2026-Calendar.htm
https://www.hebcal.com/holidays/chanukah-2026

Cormorant Garamond, Frank Ruhl Libre and Manrope: Google Fonts.
Font licenses are in licenses/ and dist/assets/licenses/.
The envelope is original CSS; all branding uses the official Congress PNG.
The envelope uses the original supplied nine-candle seal image.
The large hero candle illustration was removed at the user’s request.
Hilton mentions link to the official hotel page. The envelope is horizontal,
and 2026 uses normal character spacing. Decorative coordinates were removed.

BROWSER BEHAVIOUR
Invitation appears once per browser tab session, with a skip option. No replay control is shown.
Language changes preserve the current section after the invitation has been opened.
Gallery photographs are static images in horizontal scrolling rows.
Clicking photographs does not zoom, expand or open a dialog.
No modal dialogs or photo-open overlay buttons are used.
Reduced-motion preference disables animated effects. The navbar contains no animation toggle.
Page content and photos remain visible if JavaScript is disabled.

Typography: minimum text size is 14px (0.875rem at the 16px root) across all breakpoints.

Gallery: three columns on desktop; one horizontally scrollable row on mobile.
Stylesheet and script URLs include content hashes to avoid stale asset reuse.
Minimum labels and metadata use an explicit font-size of 14px.

Editorial preference: do not use em dashes. The programme introduction does not repeat the start time.
Date and month are grouped together, with year and time on the line below.

2026-11-19 refinements
- Original official Hilton photograph extended with blue sky and graded sapphire/gold using built-in image generation. Original and edited masters are in source-assets; web delivery is dist/assets/hilton-blue-hour.jpg.
- typography.py inserts non-breaking final word pairs across inline links in all three languages. Responsive heading fitting keeps a 14px minimum.
- Authored dimensions use even pixel values, with CSS round() for fluid sizes. One-pixel border hairlines remain.
- Text blocks fade and rise once on scroll, with a short stagger. Hero reveal waits for the invitation to open. Reduced motion disables these effects.

- Black Tie artwork replaced by an AI-generated editorial photograph of fictional models. The visible image caption was removed at the user’s request.

- Do not use middle-dot separators. Page titles use Hanukkah 2026 at Hilton Tel Aviv, localized for each language.

- JavaScript uses locale-aware sentence segmentation to keep sentence-opening word pairs together across inline markup; MutationObserver covers later content changes. Native line wrapping adapts at any viewport width.
- The opened letter title transitions into the hero title using measured positions, font sizes, letter spacing and colours. Skip, resize and reduced motion resolve directly to the final heading.

- VERA Group logo uses a white CSS filter against the blue background. Expanded FAQ close marks change from gold to ivory.

- Footer Congress logo uses the original artwork supplied by the user: https://static.tildacdn.com/tild3330-3035-4637-a237-653130646532/noroot.png. CSS renders its original silhouette and lettering white against the dark background.

- Programme updated from the six-part description supplied by Veronika through the user, including the boys’ choir, Chaya Mushka school initiative, three Rebbe dollars charity auction, and festive raffle. Russian, English, and Hebrew copies are aligned.

- Footer replay button removed. Invitation memory remains per-tab sessionStorage; direct section links skip the intro.

- Serif place styling is assigned to standalone location labels and complete addresses; body prose is styled as a whole. Dates, times and telephone numbers share locally hosted Roboto Mono with lining/tabular numerals. The venue overlay uses a restrained 28–36px size.
- The hotel photograph uses a normal-height window (420–620px desktop, 320–400px mobile). Its full-size image moves upward through the available overflow faster than the page, revealing the roof and then the lower facade. Reduced motion keeps the image still.
- Dress code reduced to Black Tie and two concise bullet lists.

- Roboto Mono variable font and its SIL Open Font License are bundled under dist/assets.

- Typography is centralized in src/styles/typography.css and assigned by content role. Complete address blocks use one serif style and link to Google Maps. Body copy and labels no longer contain city-name font fragments. Dates, times and phones use Roboto Mono.
- Removed duplicate hotel/directions buttons; the hotel heading and address carry those links. Images cannot be dragged; artwork and button labels are excluded from text selection.

HISTORICAL VENUE RESEARCH (19 November 2026)
Dubai, 22 December 2022: Four Seasons, reported by event media partner Dubai People.
The article does not distinguish Jumeirah Beach from DIFC. Do not add a branch,
address or branch-specific hotel link until an organiser confirms it.
https://dubaipeople.ae/2023/01/25/yoka-iizuka-jewelry-house-and-the-first-jewish-womens-congress-organize-the-first-ever-hanukkah-miracle-gala-evening-in-dubai/

Moscow, 21 May 2023: Irina Viner Gymnastics Palace, 24 Luzhniki Street,
Building 24, Moscow. This was an event venue, not a hotel gala.
Report by co-organiser STMEGI:
https://stmegi.com/article/pervyy-zhenskiy-evreyskiy-kongress-i-fond-stmegi-proveli-v-chest-26-iyara-meropriyatie-zhenskiy-fron
Official address:
https://vinerpalace.ru/contacts/

Baku 2022: STMEGI's May 2022 newspaper mentions a Congress challah event on
28 April, but does not name its venue. Archive PDF is larger than 10MB.
https://stmegi.com/upload/iblock/27e/27e40c27e6b665df6dab532a05400ce3.pdf
A July 2023 report names Mogan Hotel for a different Baku event, organised by
Ebraeli and the Georgian Jewish community. It must not be attached to the 2022 photo.
https://stmegi.com/article/afrashat-khala-v-baku

REFACTOR VALIDATION
Automated checks cover locale parity, safe copy markup, non-nested hotel links,
inline typography, unique IDs, local assets, section links, minimum font sizes and
calendar timezone/line folding. Browser QA covers responsive RU/EN/HE pages and
horizontal gallery layout. Hebrew remains an initial translation for native review.

NEW PHOTO COLLECTIONS
Guest section: six supplied original JPGs are copied byte-for-byte into dist/assets
with guest-*-original.jpg filenames. No generated guest portrait edits are used.
Names have not been supplied, so captions do not identify people. The section is
explicitly presented as guests of previous gatherings, not confirmed 2026 attendees.
Atmosphere section: four AI-assisted retouches remove people and visual clutter.
IMG_7359 restores strong background bokeh; IMG_7366 uses subdued brass chair frames.
Final PNG masters: source-assets/retouched/. Web JPEGs: dist/assets/atmosphere-*.jpg.
Exact built-in image_gen prompts: source-assets/retouch-prompts.json.
All three galleries use static photo tiles with horizontal scrolling; no zoom or dialogs.

LANGUAGE AND ICON RULES
The invitation, animated landing title, brand city and hotel names come from
content.json for each locale. Russian uses Cyrillic, English Latin and Hebrew Hebrew.
The blessing is localized (Мошиах сейчас / Moshiach now / משיח עכשיו) and uses gold.
No emoji or emoji fonts. Decorative controls and ornaments use inline SVG icons.

IMG_7367 screen update: generated title card for the current event, using the cleaned-up interior as input. Original retouch retained. Final master: source-assets/retouched/IMG_7367-hanukkah-screen.png. Web asset: dist/assets/atmosphere-7367-hanukkah.jpg.

Localized TV screens: Russian keeps IMG_7367-hanukkah-screen.png; English and Hebrew masters add -en and -he. event.json localized_files selects the image for each page.
Event-title years use the same display family as the title; date/time and phone fields retain their dedicated numeric typography.

Loading and invitation update:
- Critical font preloads and a pre-paint typography gate fit text before revealing it.
- Font failure uses a stable system-font palette after at most four seconds.
- src/styles/invitation.css provides CSS/SVG stationery grain, fibres, folds and staged lighting.
- Seal release, flap opening and paper extraction precede the title flight; reduced-motion skips opening.
- The header blessing shares the language control's horizontal centre.
Related videos: organizer page https://fjwc.ru/initiatives/events#rec884043142 .
Each city card links via a text fragment to the original Russian video caption.
These are explicitly related gatherings, not asserted to depict the photographed event.
Dubai source embed b30bcafc1355b1d5214d666c7d9c2943; Baku 2cfd4997186b6e0ae71f6983242e70a0; 26 Iyar 2022 b636b71b9bd9ea0fba3c3e7803c3ff72.

Hero rays: three portions of the original light texture independently fade over randomized 18–36 second phases. Opacity only; no rotation or scaling. Paused offscreen/in background tabs, static with reduced motion.
Header brand keeps the event name and year together, city beneath, and changes gold to white on hover/focus without an underline.

OFFICIAL CONGRESS BRANDING (20 November 2026)
The supplied official PNG is used intact in the signature, header, inner letter,
footer and favicon. Custom mark.svg and its generated favicon were retired.
The signature and footer reveal the original colours on hover/focus; the header
keeps its requested gold-to-white treatment. Original wax-seal photograph remains.
The wordmark visually resembles Georgia Bold. fjwc.ru declares Georgia alongside
Arial and Playfair Display SC, but this does not establish the logo font conclusively.
Congress name links in the hero and signature use exactly Georgia, serif.
No proprietary font files are redistributed.
Microsoft license guidance: https://learn.microsoft.com/en-us/typography/fonts/font-faq
A possible open-source alternative for later consideration is PT Serif (SIL OFL),
not an identified exact match: https://github.com/google/fonts/tree/main/ofl/ptserif

CONGRESS WORDMARK: CHARIS SIL
User-selected Charis SIL Regular 6.200 is hosted locally as WOFF2, under SIL OFL.
Source: https://software.sil.org/downloads/r/charis/CharisSIL-6.200.zip
License copies: licenses/Charis-SIL-OFL.txt and dist/assets/licenses/Charis-SIL-OFL.txt.
Russian and English wordmarks in hero/signature have an uppercase descriptor
at 23px with normal line height/tracking, then Congress at 65px/64px with .05em
tracking. Both lines reduce proportionally within narrow containers, minimum14px.
Hebrew uses the existing Hebrew-capable Frank Ruhl Libre and natural reading order.
Gold/white colours remain; the original #783518 is a reference only.

Wordmark reduced on request: Congress 32.5px/32px, descriptor retained at the site minimum14px. Signature image32px and gap10px. Removed inter-span whitespace entirely; accessible link labels preserve the full organisation name.

Congress name now40px/40px. Global grain is positioned against the full document, with viewport-sized repeated tiles, so it moves naturally with scrolling without a JS animation loop.

MATERIAL REFINEMENT
Removed the body-wide SVG turbulence overlay. Main navy surfaces now use a very
subtle CSS textile weave with 4px/6px repeat, behind text and photographs. The
pattern scrolls natively with the document. The envelope and inner letter have
local 120px paper-fibre tiles, drawn as irregular fine curves without turbulence
or raster images. Existing stationery lighting and opening motion are retained.
Design reference: https://nz.hostadvice.com/blog/website-design/texture-in-web-design/

PROGRAMME UPDATE (26 November 2026)
User supplied provisional schedule: reception 18:00, seating 18:45, candle lighting 19:00.
Remaining items have no assigned start time. Start time now 18:00 across metadata, invitation and calendar.
Auction: old claim of three dollars removed. User only knows receiving years 1984 and 1986;
number of lots and provenance remain unconfirmed. Authentic lot photos have not been supplied.
Do not substitute stock/generated dollar images for the actual lots.
Portrait source/license: licenses/rebbe-portrait.txt.
Tzedakah explanation: https://www.chabad.org/therebbe/article_cdo/aid/4632810/jewish/What-Does-a-Dollar-From-the-Rebbe-Represent.htm

PRESIDENT'S MESSAGE (26 November 2026)
English message and the spelling Judith Sorkina supplied by the user.
RU and HE translations added. No claim of independent name verification.
Official portrait and handwritten signature have not been supplied; no substitute image is shown.
The attribution uses the supplied name and title in text.

IMPACT FIGURES (26 November 2026)
All six figures and their English labels were supplied directly by the user.
14,000 unique contacts is an estimate. No annual totals, dates, percentages or other inferred statistics added.
RU and HE labels translated; values shared through event.json.
