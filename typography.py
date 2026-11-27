"""Keep personal names and final word pairs together, preserving inline links."""
from html.parser import HTMLParser
import html
import re

# Explicit editorial names avoid treating every capitalized heading as a person.
# Include localized spellings and grammatical cases used in the page copy.
PERSON_NAMES = (
    "Любавичский Рэбе", "Любавичского Рэбе", "Любавичскому Рэбе",
    "Ирина Винер", "Ирины Винер", "Хая Мушка",
    "Lubavitcher Rebbe", "Irina Viner", "Chaya Mushka",
    "הרבי מליובאוויטש", "אירינה וינר", "חיה מושקא",
)
PERSON_NAME_PATTERN = re.compile(
    r"(?<!\w)(?:" + "|".join(
        r"[ \t\u00a0]+".join(map(re.escape, name.split()))
        for name in PERSON_NAMES
    ) + r")(?!\w)"
)

class KeepWordPairs(HTMLParser):
    blocks={'p','h1','h2','h3','h4','h5','h6','figcaption','summary','button','a','span','strong','small','label','dt','dd','time','li','address'}
    void={'meta','link','img','br','hr','input','source','wbr'}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tokens=[]
        self.stack=[]
    def handle_starttag(self,tag,attrs):
        self.tokens.append(['markup',self.get_starttag_text()])
        if tag=='br':
            for frame in self.stack:
                if frame['scope']:frame['text'].append(None)
        if tag not in self.void:
            excluded=tag in {'head','script','style','svg'} or any(f['excluded'] for f in self.stack)
            self.stack.append({'tag':tag,'excluded':excluded,'scope':tag in self.blocks and not excluded,'text':[]})
    def handle_startendtag(self,tag,attrs):
        self.tokens.append(['markup',self.get_starttag_text()])
    def handle_endtag(self,tag):
        if any(f['tag']==tag for f in self.stack):
            while self.stack:
                frame=self.stack.pop()
                if frame['scope']:self.bind_pairs(frame['text'])
                if frame['tag']==tag:break
        self.tokens.append(['markup','</'+tag+'>'])
    def handle_data(self,data):
        if any(frame['tag'] in {'script', 'style'} for frame in self.stack):
            self.tokens.append(['markup', data])
            return
        index=len(self.tokens)
        self.tokens.append(['text',data])
        for frame in self.stack:
            if frame['scope']:frame['text'].append(index)
    def handle_decl(self,decl):self.tokens.append(['markup','<!'+decl+'>'])
    def handle_comment(self,data):self.tokens.append(['markup','<!--'+data+'-->'])
    def bind_pairs(self,indices):
        text='';mapping=[]
        for index in indices:
            if index is None:text+='\n';mapping.append(None);continue
            value=self.tokens[index][1]
            text+=value;mapping.extend((index,j) for j in range(len(value)))
        for name in PERSON_NAME_PATTERN.finditer(text):
            for position in range(name.start(), name.end()):
                point = mapping[position]
                if point is not None and text[position] in ' \t':
                    index, offset = point
                    value = self.tokens[index][1]
                    self.tokens[index][1] = value[:offset] + '\u00a0' + value[offset+1:]
        for sentence in re.finditer(r'[^\n.!?…]+(?:[.!?…]+["\u201d\u00bb\u05f4]*)?',text):
            words=list(re.finditer(r'\S+',sentence[0]))
            if len(words)<2:continue
            start=sentence.start()+words[-2].end()
            end=sentence.start()+words[-1].start()
            for position in range(start,end):
                point=mapping[position]
                if point is not None and text[position].isspace() and text[position]!='\n':
                    index,offset=point;value=self.tokens[index][1]
                    self.tokens[index][1]=value[:offset]+'\u00a0'+value[offset+1:]
    def output(self):
        return ''.join(value if kind=='markup' else html.escape(value,quote=False).replace('\u00a0','&nbsp;') for kind,value in self.tokens)

def keep_word_pairs(document):
    parser=KeepWordPairs();parser.feed(document);parser.close();return parser.output()
