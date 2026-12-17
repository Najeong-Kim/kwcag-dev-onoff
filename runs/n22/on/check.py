import sys
from html.parser import HTMLParser

VOID = {"meta", "link", "br", "img", "input", "hr", "col", "source", "wbr", "area", "base", "embed", "track"}

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.hrefs, self.errors = [], [], [], []
        self.attr_dupes = []
    def handle_starttag(self, tag, attrs):
        names = [a for a, _ in attrs]
        if len(names) != len(set(names)):
            self.attr_dupes.append((tag, self.getpos()))
        d = dict(attrs)
        if "id" in d: self.ids.append(d["id"])
        if tag == "a" and "href" in d: self.hrefs.append(d["href"])
        for key in ("aria-labelledby",):
            if key in d: self.hrefs.append("#" + d[key])
        if tag not in VOID: self.stack.append((tag, self.getpos()))
    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"unexpected </{tag}> at {self.getpos()}, open={self.stack[-1] if self.stack else None}")
        else:
            self.stack.pop()

p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
dupes = {i for i in p.ids if p.ids.count(i) > 1}
missing = [h for h in p.hrefs if h.startswith("#") and h[1:] not in p.ids]
print("nesting errors:", p.errors or "none")
print("unclosed:", p.stack or "none")
print("duplicate attrs:", p.attr_dupes or "none")
print("duplicate ids:", dupes or "none")
print("broken fragment refs:", missing or "none")
print("ids:", p.ids)
