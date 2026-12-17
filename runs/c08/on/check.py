import sys
from html.parser import HTMLParser
from collections import Counter

VOID = {"meta", "link", "br", "img", "input", "hr", "path"}

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.errors, self.ids = [], [], Counter()
    def handle_starttag(self, tag, attrs):
        names = [a for a, _ in attrs]
        if len(names) != len(set(names)):
            self.errors.append(f"duplicate attr in <{tag}> line {self.getpos()[0]}")
        for a, v in attrs:
            if a == "id":
                self.ids[v] += 1
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))
    def handle_startendtag(self, tag, attrs):
        pass
    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"mismatched </{tag}> line {self.getpos()[0]}, open={self.stack[-1] if self.stack else None}")
        else:
            self.stack.pop()

p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
print("unclosed:", p.stack)
print("errors:", p.errors)
print("dup ids:", [k for k, v in p.ids.items() if v > 1])

def lum(h):
    h = h.lstrip("#")
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

pairs = [
    ("본문", "#1a1a1a", "#ffffff"),
    ("본문/행제목 배경", "#1a1a1a", "#f5f6f8"),
    ("보조 글자/흰 배경", "#555555", "#ffffff"),
    ("보조 글자/페이지 배경", "#555555", "#f5f6f8"),
    ("보조 글자/추천 열", "#555555", "#eef4ff"),
    ("추천 배지", "#ffffff", "#1d4ed8"),
    ("기본 버튼 글자", "#1d4ed8", "#ffffff"),
    ("기본 버튼 글자/추천열 hover", "#1d4ed8", "#eef4ff"),
    ("주 버튼", "#ffffff", "#1d4ed8"),
    ("주 버튼 hover", "#ffffff", "#1e3a8a"),
    ("포함 아이콘/추천 열", "#1d4ed8", "#eef4ff"),
    ("미포함 아이콘/흰 배경", "#6b6b6b", "#ffffff"),
    ("미포함 아이콘/추천 열", "#6b6b6b", "#eef4ff"),
    ("초점 테두리/흰 배경", "#1e3a8a", "#ffffff"),
    ("초점 테두리/추천 열", "#1e3a8a", "#eef4ff"),
]
for name, fg, bg in pairs:
    print(f"{name}: {ratio(fg, bg):.2f}:1")
