import sys
from html.parser import HTMLParser

VOID = {"meta", "br", "img", "input", "link", "hr", "path"}

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.errors = [], [], []
    def handle_starttag(self, tag, attrs):
        names = [a for a, _ in attrs]
        if len(names) != len(set(names)):
            self.errors.append(f"duplicate attr in <{tag}> line {self.getpos()[0]}")
        for a, v in attrs:
            if a == "id":
                self.ids.append(v)
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))
    def handle_startendtag(self, tag, attrs):
        for a, v in attrs:
            if a == "id":
                self.ids.append(v)
    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"mismatched </{tag}> line {self.getpos()[0]}, open: {self.stack[-1] if self.stack else None}")
        else:
            self.stack.pop()

p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
dups = {i for i in p.ids if p.ids.count(i) > 1}
print("errors:", p.errors or "none")
print("unclosed:", p.stack or "none")
print("duplicate ids:", dups or "none")

def lum(h):
    h = h.lstrip("#")
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

pairs = [
    ("본문 #1a1d23 / 페이지 #f8fafc", "#1a1d23", "#f8fafc"),
    ("본문 #1a1d23 / 표 #ffffff", "#1a1d23", "#ffffff"),
    ("본문 #1a1d23 / 추천열 #eff6ff", "#1a1d23", "#eff6ff"),
    ("보조 #4b5563 / 페이지 #f8fafc", "#4b5563", "#f8fafc"),
    ("보조 #4b5563 / 표 #ffffff", "#4b5563", "#ffffff"),
    ("보조 #4b5563 / 추천열 #eff6ff", "#4b5563", "#eff6ff"),
    ("강조 #1d4ed8 / 표 #ffffff", "#1d4ed8", "#ffffff"),
    ("강조 #1d4ed8 / 추천열 #eff6ff", "#1d4ed8", "#eff6ff"),
    ("배지 #ffffff / #1d4ed8", "#ffffff", "#1d4ed8"),
]
for name, a, b in pairs:
    print(f"{name}: {ratio(a, b):.2f}:1")
