from html.parser import HTMLParser
import collections, re, sys

def L(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def cr(a, b):
    a, b = L(a), L(b)
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)

pairs = {
    'white on red': ('ffffff', 'b3121f'),
    'white on red-dark(hover)': ('ffffff', '8a0d17'),
    'red on white badge': ('b3121f', 'ffffff'),
    'ink on paper': ('1f1a17', 'fffdf8'),
    'muted on paper': ('574e48', 'fffdf8'),
    'muted on card': ('574e48', 'ffffff'),
    'white on green': ('ffffff', '1d5e3a'),
    'red-dark link on paper': ('8a0d17', 'fffdf8'),
    'red-dark on hover bg': ('8a0d17', 'f3ede6'),
    'ink on hover bg': ('1f1a17', 'f3ede6'),
    'white skip on ink': ('ffffff', '1f1a17'),
}
for k, (a, b) in pairs.items():
    print(f'{k:28s} {cr(a, b):.2f}')

src = open(sys.argv[1], encoding='utf-8').read()
void = {'meta', 'br', 'img', 'input', 'link', 'hr'}

class P(HTMLParser):
    def __init__(s):
        super().__init__()
        s.st, s.ids, s.err = [], collections.Counter(), []
    def handle_starttag(s, t, a):
        names = [k for k, _ in a]
        if len(names) != len(set(names)):
            s.err.append(('dup attr', t))
        for k, v in a:
            if k == 'id':
                s.ids[v] += 1
        if t not in void:
            s.st.append(t)
    def handle_endtag(s, t):
        if not s.st or s.st[-1] != t:
            s.err.append(('mismatch', t, s.st[-3:]))
        else:
            s.st.pop()

p = P()
p.feed(src)
print('errors', p.err, 'unclosed', p.st, 'dup ids', [k for k, v in p.ids.items() if v > 1])
for h in re.findall(r'href="#([^"]+)"', src):
    print('anchor', h, h in p.ids)
for h in re.findall(r'aria-labelledby="([^"]+)"', src):
    print('labelledby', h, h in p.ids)
