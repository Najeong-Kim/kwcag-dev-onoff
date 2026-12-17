import os, sys
out = sys.argv[1]
FONT = "font-family=\"'IBM Plex Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif\""

# ---------- 1. Calendar (informative) ----------
W, H = 448, 380
cw, ch = 60, 46
x0, y0 = 14, 96
days = ["일", "월", "화", "수", "목", "금", "토"]
closed = {7, 14, 21, 25, 28}
short = {31}
p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
     f'<rect width="{W}" height="{H}" rx="14" fill="#ffffff"/>',
     f'<rect x="1" y="1" width="{W-2}" height="{H-2}" rx="13" fill="none" stroke="#c9d6d4" stroke-width="2"/>',
     '<text x="24" y="44" font-size="22" font-weight="700" fill="#12312e">2026년 12월</text>',
     '<rect x="268" y="24" width="18" height="18" rx="4" fill="#b8322a"/>',
     '<text x="292" y="38" font-size="13" fill="#12312e">휴관</text>',
     '<rect x="338" y="24" width="18" height="18" rx="4" fill="#fff" stroke="#1d6b63" stroke-width="2" stroke-dasharray="3 2"/>',
     '<text x="362" y="38" font-size="13" fill="#12312e">단축 운영</text>']
for i, d in enumerate(days):
    col = "#b8322a" if i == 0 else "#4d6a66"
    p.append(f'<text x="{x0+i*cw+cw/2}" y="{y0-16}" font-size="13" text-anchor="middle" fill="{col}" font-weight="600">{d}</text>')
start = 2  # 2026-12-01 is Tuesday
for day in range(1, 32):
    idx = start + day - 1
    r, c = divmod(idx, 7)
    x, y = x0 + c * cw, y0 + r * ch
    if day in closed:
        p.append(f'<rect x="{x+6}" y="{y+4}" width="{cw-12}" height="{ch-8}" rx="8" fill="#b8322a"/>')
        fill, wt = "#ffffff", "700"
    elif day in short:
        p.append(f'<rect x="{x+6}" y="{y+4}" width="{cw-12}" height="{ch-8}" rx="8" fill="#fff" stroke="#1d6b63" stroke-width="2" stroke-dasharray="4 3"/>')
        fill, wt = "#1d6b63", "700"
    else:
        fill, wt = ("#b8322a" if c == 0 else "#12312e"), "400"
    p.append(f'<text x="{x+cw/2}" y="{y+ch/2+6}" font-size="16" text-anchor="middle" fill="{fill}" font-weight="{wt}">{day}</text>')
p.append('<text x="24" y="362" font-size="12.5" fill="#4d6a66">25일 성탄절 휴관 · 31일은 17시에 문을 닫습니다</text>')
p.append('</svg>')
open(os.path.join(out, "calendar-2026-12.svg"), "w").write("\n".join(p))

# ---------- 2. Rules sign (informative) ----------
def slash(cx, cy, r=34):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#b8322a" stroke-width="7"/>'
            f'<line x1="{cx-r*0.7}" y1="{cy-r*0.7}" x2="{cx+r*0.7}" y2="{cy+r*0.7}" stroke="#b8322a" stroke-width="7"/>')
def ok(cx, cy, r=34):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#1d6b63" stroke-width="7"/>'

cells = []
# food: bowl + chopsticks, prohibited
cx, cy = 70, 72
cells.append(f'<path d="M{cx-20} {cy} h40 a20 18 0 0 1 -40 0z" fill="#12312e"/>'
             f'<line x1="{cx+4}" y1="{cy-26}" x2="{cx+14}" y2="{cy-4}" stroke="#12312e" stroke-width="4" stroke-linecap="round"/>'
             f'<line x1="{cx+12}" y1="{cy-28}" x2="{cx+20}" y2="{cy-6}" stroke="#12312e" stroke-width="4" stroke-linecap="round"/>'
             + slash(cx, cy) +
             f'<text x="{cx}" y="140" font-size="14" text-anchor="middle" fill="#12312e" font-weight="600">음식물</text>')
# lidded cup ok
cx = 190
cells.append(f'<path d="M{cx-13} {cy-12} h26 l-4 34 h-18z" fill="#12312e"/>'
             f'<rect x="{cx-16}" y="{cy-20}" width="32" height="8" rx="3" fill="#12312e"/>'
             + ok(cx, cy) +
             f'<text x="{cx}" y="140" font-size="14" text-anchor="middle" fill="#12312e" font-weight="600">뚜껑 있는 음료</text>')
# phone call prohibited in reading room
cx = 310
cells.append(f'<rect x="{cx-12}" y="{cy-22}" width="24" height="42" rx="5" fill="#12312e"/>'
             f'<rect x="{cx-8}" y="{cy-16}" width="16" height="26" rx="2" fill="#ffffff"/>'
             f'<path d="M{cx+18} {cy-14} q8 8 0 16 M{cx+24} {cy-20} q14 14 0 28" fill="none" stroke="#12312e" stroke-width="3" stroke-linecap="round"/>'
             + slash(cx, cy) +
             f'<text x="{cx}" y="140" font-size="14" text-anchor="middle" fill="#12312e" font-weight="600">열람실 통화</text>')
# pets prohibited
cx = 430
cells.append(f'<ellipse cx="{cx}" cy="{cy+8}" rx="11" ry="9" fill="#12312e"/>'
             f'<circle cx="{cx-13}" cy="{cy-6}" r="5" fill="#12312e"/><circle cx="{cx-4}" cy="{cy-14}" r="5" fill="#12312e"/>'
             f'<circle cx="{cx+6}" cy="{cy-14}" r="5" fill="#12312e"/><circle cx="{cx+14}" cy="{cy-5}" r="5" fill="#12312e"/>'
             + slash(cx, cy) +
             f'<text x="{cx}" y="140" font-size="14" text-anchor="middle" fill="#12312e" font-weight="600">반려동물</text>'
             f'<text x="{cx}" y="158" font-size="11.5" text-anchor="middle" fill="#4d6a66">보조견은 출입 가능</text>')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 176" {FONT}>'
       '<rect width="500" height="176" rx="14" fill="#ffffff"/>'
       '<rect x="1" y="1" width="498" height="174" rx="13" fill="none" stroke="#c9d6d4" stroke-width="2"/>'
       + "".join(cells) + '</svg>')
open(os.path.join(out, "rules-sign.svg"), "w").write(svg)

# ---------- 3. Hero illustration (decorative) ----------
hero = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260">
<circle cx="230" cy="120" r="110" fill="#d7e7e3"/>
<rect x="60" y="214" width="250" height="10" rx="3" fill="#12312e"/>
<rect x="86" y="190" width="150" height="24" rx="3" fill="#1d6b63"/>
<rect x="96" y="196" width="130" height="3" fill="#d7e7e3"/>
<rect x="100" y="164" width="128" height="26" rx="3" fill="#e2a63b"/>
<rect x="110" y="171" width="108" height="3" fill="#12312e" opacity=".35"/>
<rect x="80" y="140" width="140" height="24" rx="3" fill="#b8322a"/>
<rect x="90" y="146" width="120" height="3" fill="#ffffff" opacity=".5"/>
<g transform="rotate(-12 150 120)"><rect x="96" y="112" width="118" height="22" rx="3" fill="#2f4f8a"/>
<rect x="106" y="118" width="98" height="3" fill="#ffffff" opacity=".5"/></g>
<rect x="252" y="170" width="38" height="44" rx="4" fill="#12312e"/>
<path d="M271 170 C 262 140, 238 132, 236 110 C 258 116, 268 134, 271 160 C 274 126, 290 104, 312 100 C 306 126, 284 140, 271 170z" fill="#1d6b63"/>
<path d="M271 170 C 266 150, 252 146, 250 130" fill="none" stroke="#12312e" stroke-width="2"/>
<circle cx="300" cy="50" r="5" fill="#e2a63b"/><circle cx="96" cy="70" r="3.5" fill="#1d6b63"/><circle cx="330" cy="150" r="3" fill="#b8322a"/>
</svg>'''
open(os.path.join(out, "hero-books.svg"), "w").write(hero)
print("ok")
