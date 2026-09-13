"""Prays varaqidan mahsulot rasmi turgan joyni topadi.

Jadval va matn: deyarli oq fon + ingichka qora chiziq.
Mahsulot rasmi: o'rta tonlar, rangli, uzluksiz.
"""
import numpy as np, sys, glob, os, json
from PIL import Image

B = 8  # blok o'lchami

def blocks(a, b=B):
    h, w = a.shape[:2]
    h -= h % b; w -= w % b
    a = a[:h, :w]
    if a.ndim == 3:
        return a.reshape(h//b, b, w//b, b, a.shape[2]).transpose(0,2,1,3,4)
    return a.reshape(h//b, b, w//b, b).transpose(0,2,1,3)

def photo_mask(path):
    im = Image.open(path).convert("RGB")
    rgb = np.asarray(im, dtype=np.float32)
    lum = rgb.mean(axis=2)
    mx, mn = rgb.max(axis=2), rgb.min(axis=2)
    sat = (mx - mn)

    Lb = blocks(lum)                      # (by,bx,B,B)
    Sb = blocks(sat)
    near_white = (Lb > 238).mean(axis=(2,3))
    near_black = (Lb < 60).mean(axis=(2,3))
    std  = Lb.std(axis=(2,3))
    satm = Sb.mean(axis=(2,3))

    # rasm bloki: oq ham emas, sof matn ham emas
    m = (near_white < 0.72) & (std > 6) & (near_black < 0.55)
    # juda to'q ko'k sarlavha panellari (bir xil rang) — chiqarib tashlaymiz
    flat_dark = (std < 12) & (Lb.mean(axis=(2,3)) < 120)
    m &= ~flat_dark
    return m, satm, im.size

def components(mask, min_blocks=40):
    from collections import deque
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    out = []
    for y in range(h):
        for x in range(w):
            if not mask[y,x] or seen[y,x]: continue
            q = deque([(y,x)]); seen[y,x]=True; pts=[]
            while q:
                cy,cx = q.popleft(); pts.append((cy,cx))
                for dy in (-1,0,1):
                    for dx in (-1,0,1):
                        ny,nx = cy+dy, cx+dx
                        if 0<=ny<h and 0<=nx<w and mask[ny,nx] and not seen[ny,nx]:
                            seen[ny,nx]=True; q.append((ny,nx))
            if len(pts) >= min_blocks:
                ys=[p[0] for p in pts]; xs=[p[1] for p in pts]
                out.append((min(ys),min(xs),max(ys),max(xs),len(pts)))
    return out

if __name__ == "__main__":
    for f in sorted(glob.glob(sys.argv[1])):
        m, sat, size = photo_mask(f)
        comps = components(m)
        print(f"\n{os.path.basename(f)}  {size[0]}x{size[1]}  -> {len(comps)} nomzod")
        for (y0,x0,y1,x1,n) in sorted(comps, key=lambda c:-c[4])[:14]:
            px0,py0,px1,py1 = x0*B, y0*B, (x1+1)*B, (y1+1)*B
            w,h = px1-px0, py1-py0
            ar = w/h if h else 0
            print(f"   ({px0:4d},{py0:4d})-({px1:4d},{py1:4d})  {w:4d}x{h:4d}  ar={ar:.2f}  bloklar={n}")

def product_boxes(path, pad=0.10):
    m, sat, size = photo_mask(path)
    out = []
    for (y0,x0,y1,x1,n) in components(m, min_blocks=25):
        px0,py0,px1,py1 = x0*B, y0*B, (x1+1)*B, (y1+1)*B
        w,h = px1-px0, py1-py0
        if w < 48 or h < 48: continue
        ar = w/h
        if not (0.45 <= ar <= 2.2): continue     # kvadratga yaqin
        if w*h > 0.12*size[0]*size[1]: continue  # banner emas
        if py1 < size[1]*0.06: continue          # yuqori sarlavha
        out.append((px0,py0,px1,py1,w,h))
    return out, size
