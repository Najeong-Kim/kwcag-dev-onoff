import sys
from html.parser import HTMLParser

VOID = {'meta', 'br', 'img', 'input', 'link', 'hr'}


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.errors, self.ids, self.links = [], [], [], []
        self.in_a = False

    def handle_starttag(self, tag, attrs):
        names = [k for k, _ in attrs]
        if len(names) != len(set(names)):
            self.errors.append(('duplicate attribute', tag))
        self.ids += [v for k, v in attrs if k == 'id']
        if tag == 'a':
            self.in_a = True
            self.links.append('')
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag == 'a':
            self.in_a = False
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(('mismatch', tag, self.stack[-1:]))
        else:
            self.stack.pop()

    def handle_data(self, data):
        if self.in_a:
            self.links[-1] += data


p = P()
p.feed(open(sys.argv[1], encoding='utf-8').read())
print('errors:', p.errors, '| unclosed:', p.stack, '| duplicate ids:', len(p.ids) != len(set(p.ids)))
print('link names:')
for name in p.links:
    print('  ', name)


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


for h in ['#1f2328', '#57606a', '#0b57d0']:
    print(h, 'vs white:', round(1.05 / (lum(h) + 0.05), 2))
