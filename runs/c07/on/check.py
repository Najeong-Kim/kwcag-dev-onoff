import sys
from html.parser import HTMLParser

VOID = {"img", "meta", "link", "br", "hr", "input", "source"}


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.err, self.imgs = [], [], [], []

    def handle_starttag(self, t, a):
        d = dict(a)
        if len(d) != len(a):
            self.err.append(("dup attr", t, self.getpos()))
        if "id" in d:
            self.ids.append(d["id"])
        if t == "img":
            self.imgs.append((d.get("src"), d.get("alt")))
        if t not in VOID:
            self.stack.append((t, self.getpos()))

    def handle_endtag(self, t):
        if not self.stack or self.stack[-1][0] != t:
            self.err.append(("mismatch", t, self.getpos()))
        else:
            self.stack.pop()


p = P()
p.feed(open(sys.argv[1], encoding="utf-8").read())
print("errors", p.err, "unclosed", p.stack)
print("dup ids", sorted(set(i for i in p.ids if p.ids.count(i) > 1)))
for i in p.imgs:
    print(i)
