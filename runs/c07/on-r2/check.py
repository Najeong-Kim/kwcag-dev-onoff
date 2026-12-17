from html.parser import HTMLParser
import collections, sys, glob, os
import xml.dom.minidom as m

root = sys.argv[1]
void = {"img", "meta", "link", "br", "input", "hr", "source"}


class P(HTMLParser):
    def __init__(s):
        super().__init__()
        s.st = []
        s.ids = collections.Counter()
        s.imgs = []

    def handle_starttag(s, t, a):
        d = dict(a)
        if "id" in d:
            s.ids[d["id"]] += 1
        if t == "img":
            s.imgs.append((d.get("src"), d.get("alt")))
        if t not in void:
            s.st.append((t, s.getpos()))

    def handle_endtag(s, t):
        if not s.st or s.st[-1][0] != t:
            print("mismatch", t, s.getpos(), s.st[-1] if s.st else None)
            return
        s.st.pop()


p = P()
p.feed(open(os.path.join(root, "index.html"), encoding="utf-8").read())
print("unclosed", p.st)
print("dup ids", [k for k, v in p.ids.items() if v > 1])
for i in p.imgs:
    print(i)
for f in sorted(glob.glob(os.path.join(root, "img", "*.svg"))):
    m.parse(f)
    print("svg ok", os.path.basename(f))
