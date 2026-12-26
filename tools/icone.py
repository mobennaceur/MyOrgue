"""Dessine l'icône : la rosace du rythme maqsum, et cinq touches au centre. Sortie SVG et PNG."""
import math, os, subprocess, sys
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web','public','icons'); os.makedirs(OUT,exist_ok=True)
def svg(pad=0):
    S=512; m=256; R=176-pad; g=[f'<rect width="{S}" height="{S}" fill="#0f262c"/>',f'<circle cx="{m}" cy="{m}" r="{R+44}" fill="#07181c"/>',f'<circle cx="{m}" cy="{m}" r="{R}" fill="none" stroke="#4b6d70" stroke-width="5"/>']
    a0,a1=-90,-90+225; p=lambda a:(m+R*math.cos(math.radians(a)),m+R*math.sin(math.radians(a))); x0,y0=p(a0); x1,y1=p(a1); g.append(f'<path d="M{x0:.1f} {y0:.1f}A{R} {R} 0 1 1 {x1:.1f} {y1:.1f}" fill="none" stroke="#e3ae4f" stroke-width="11"/>')
    for i,k in enumerate(['D','T','','T','D','','T','']):
        if not k: continue
        x,y=p(-90+i*45)
        if k=='D': g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="27" fill="#f3eadb"/>')
        else: q=25; g.append(f'<path d="M{x:.1f} {y-q:.1f}L{x+q:.1f} {y:.1f}L{x:.1f} {y+q:.1f}L{x-q:.1f} {y:.1f}Z" fill="#d07b45"/>')
    w=(R-52)*2; h=w*.62; X=m-w/2; Y=m-h/2; n=4; kw=w/n
    for i in range(n): g.append(f'<rect x="{X+i*kw+2:.1f}" y="{Y:.1f}" width="{kw-4:.1f}" height="{h:.1f}" rx="7" fill="#f3eadb"/>')
    for i in (1,2,3): g.append(f'<rect x="{X+i*kw-kw*.3:.1f}" y="{Y:.1f}" width="{kw*.6:.1f}" height="{h*.58:.1f}" rx="5" fill="#0f262c"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}">{"".join(g)}</svg>'
open(f'{OUT}/icon.svg','w').write(svg()); open('/tmp/mask.svg','w').write(svg(34))
import cairosvg
for n,src in ((180,f'{OUT}/icon.svg'),(192,f'{OUT}/icon.svg'),(512,f'{OUT}/icon.svg')): cairosvg.svg2png(url=src,write_to=f'{OUT}/icon-{n}.png',output_width=n,output_height=n)
cairosvg.svg2png(url='/tmp/mask.svg',write_to=f'{OUT}/masque-512.png',output_width=512,output_height=512)
if len(sys.argv)>1: cairosvg.svg2png(url=f'{OUT}/icon.svg',write_to=sys.argv[1],output_width=1024,output_height=1024)
