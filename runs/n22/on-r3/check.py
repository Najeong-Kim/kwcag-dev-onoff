import sys
from html.parser import HTMLParser

VOID = {"meta", "link", "br", "img", "input", "hr"}

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.hrefs, self.stack, self.errors = [], [], [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if len(a) != len(attrs):
            self.errors.append(f"duplicate attribute in <{tag}> line {self.getpos()[0]}")
        if "id" in a: self.ids.append(a["id"])
        if tag == "a" and a.get("href", "").startswith("#"): self.hrefs.append(a["href"][1:])
        if tag not in VOID: self.stack.append((tag, self.getpos()[0]))
    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"mismatched </{tag}> line {self.getpos()[0]}, open: {self.stack[-1] if self.stack else None}")
            return
        self.stack.pop()

p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
dups = {i for i in p.ids if p.ids.count(i) > 1}
missing = [h for h in p.hrefs if h not in p.ids]
print("ids:", p.ids)
print("duplicate ids:", dups or "none")
print("in-page links:", p.hrefs)
print("missing targets:", missing or "none")
print("nesting errors:", p.errors or "none")
print("unclosed:", p.stack or "none")
