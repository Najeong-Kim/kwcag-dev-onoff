import sys
from html.parser import HTMLParser

VOID = {"meta", "link", "br", "img", "input", "hr", "col", "source", "area", "base", "wbr"}

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.hrefs, self.errors = [], [], [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        names = [k for k, _ in attrs]
        if len(names) != len(set(names)):
            self.errors.append(f"duplicate attribute in <{tag}> line {self.getpos()[0]}")
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "a" and a.get("href", "").startswith("#"):
            self.hrefs.append(a["href"][1:])
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))
    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"mismatched </{tag}> line {self.getpos()[0]}, open={self.stack[-1] if self.stack else None}")
        else:
            self.stack.pop()

p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
dups = {i for i in p.ids if p.ids.count(i) > 1}
missing = [h for h in p.hrefs if h not in p.ids]
print("unclosed:", p.stack)
print("errors:", p.errors)
print("duplicate ids:", dups)
print("anchor targets missing:", missing)
print("anchor targets:", p.hrefs)
