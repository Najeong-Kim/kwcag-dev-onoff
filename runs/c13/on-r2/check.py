import sys
from html.parser import HTMLParser

VOID = {"meta", "link", "br", "img", "input", "hr"}


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.st, self.ids, self.err, self.links, self.cur = [], [], [], [], None

    def handle_starttag(self, t, a):
        d = dict(a)
        if "id" in d:
            self.ids.append(d["id"])
        if t == "a":
            self.cur = ""
        if t not in VOID:
            self.st.append(t)

    def handle_endtag(self, t):
        if t == "a":
            self.links.append(" ".join(self.cur.split()))
            self.cur = None
        if self.st and self.st[-1] == t:
            self.st.pop()
        else:
            self.err.append(t)

    def handle_data(self, d):
        if self.cur is not None:
            self.cur += d


p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
print("unclosed:", p.st, "mismatch:", p.err,
      "dup ids:", [i for i in set(p.ids) if p.ids.count(i) > 1])
for name in p.links:
    print("link name:", name)


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


for h in ["1a1a1a", "555555", "0b57d0"]:
    print("#" + h, "on #fff:", round(1.05 / (lum(h) + 0.05), 2))
