import sys
from html.parser import HTMLParser

src = open(sys.argv[1], encoding='utf-8').read()
void = {'meta', 'br', 'img', 'input', 'link', 'hr'}
stack, errs, ids = [], [], []


class P(HTMLParser):
    def handle_starttag(self, t, a):
        names = [k for k, _ in a]
        if len(names) != len(set(names)):
            errs.append(('dup attr', t))
        ids.extend(v for k, v in a if k == 'id')
        if t not in void:
            stack.append(t)

    def handle_endtag(self, t):
        if not stack or stack[-1] != t:
            errs.append(('mismatch', t, stack[-3:]))
        else:
            stack.pop()


P().feed(src)
print('errors', errs, 'unclosed', stack,
      'dup ids', [i for i in set(ids) if ids.count(i) > 1])


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]


def cr(a, b):
    a, b = sorted([lum(a), lum(b)], reverse=True)
    return (a + .05) / (b + .05)


for f, b in [('#1a1a1a', '#ffffff'), ('#4a4a4a', '#ffffff'), ('#1a1a1a', '#f2f4f7'),
             ('#1a1a1a', '#fafbfc'), ('#1a1a1a', '#eaf1fd'), ('#4a4a4a', '#eaf1fd'),
             ('#ffffff', '#0b57d0'), ('#0b57d0', '#ffffff')]:
    print(f, 'on', b, round(cr(f, b), 2))
