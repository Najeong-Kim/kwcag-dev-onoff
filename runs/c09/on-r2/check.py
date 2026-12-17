import sys
from html.parser import HTMLParser
from collections import Counter

VOID = {"meta", "link", "br", "img", "input", "hr", "source", "rect", "path", "ellipse"}

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.errors, self.ids, self.hrefs = [], [], Counter(), []
    def handle_starttag(self, tag, attrs):
        names = [a for a, _ in attrs]
        dup = [n for n, c in Counter(names).items() if c > 1]
        if dup:
            self.errors.append(f"duplicate attr {dup} on <{tag}> line {self.getpos()[0]}")
        for a, v in attrs:
            if a == "id":
                self.ids[v] += 1
            if a == "href":
                self.hrefs.append(v)
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.stack.pop()
    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"mismatched </{tag}> line {self.getpos()[0]}, open={self.stack[-1] if self.stack else None}")
        else:
            self.stack.pop()

p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
print("errors:", p.errors or "none")
print("unclosed:", p.stack or "none")
print("duplicate ids:", [k for k, c in p.ids.items() if c > 1] or "none")
missing = [h for h in p.hrefs if h.startswith("#") and h[1:] not in p.ids]
print("in-page links without target:", missing or "none")

def lum(h):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

pairs = [
    ("본문", "#1f2937", "#ffffff"),
    ("보조 글자/흰 배경", "#4b5563", "#ffffff"),
    ("보조 글자/회색 배경", "#4b5563", "#f3f4f6"),
    ("본문/회색 배경(메뉴 hover)", "#1f2937", "#f3f4f6"),
    ("링크", "#1d4ed8", "#ffffff"),
    ("히어로 글자", "#ffffff", "#1e3a8a"),
    ("히어로 소제목", "#bfdbfe", "#1e3a8a"),
    ("건너뛰기 링크", "#ffffff", "#1e3a8a"),
    ("푸터", "#d1d5db", "#111827"),
    ("초점 테두리/흰 배경(비텍스트)", "#1d4ed8", "#ffffff"),
]
for name, fg, bg in pairs:
    print(f"{name}: {ratio(fg, bg):.2f}:1")
