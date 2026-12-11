import random, math, os
OUT='/home/sandbox/vo/public/ornaments/user'
def write(path,W,H,g):
    by={}
    for (x,y),c in g.items():
        if 0<=x<W and 0<=y<H: by.setdefault(c,{}).setdefault(y,[]).append(x)
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" shape-rendering="crispEdges">']
    for c,rows in by.items():
        o.append(f'<g fill="{c}">')
        for y,xs in sorted(rows.items()):
            xs.sort(); st=pv=xs[0]
            for x in xs[1:]+[None]:
                if x is not None and x==pv+1: pv=x; continue
                o.append(f'<rect x="{st}" y="{y}" width="{pv-st+1}" height="1"/>')
                if x is not None: st=pv=x
        o.append('</g>')
    o.append('</svg>'); open(path,'w').write(''.join(o))
# ---------- flowers ----------
GD,GM,GL='#2b5a33','#3f7a45','#6fb25a'
def disc(g,cx,cy,r,c):
    for y in range(-r,r+1):
        for x in range(-r,r+1):
            if x*x+y*y<=r*r+r*0.6: g[(cx+x,cy+y)]=c
def five(base,light,center,W=15):
    g={}; cx=cy=7
    for k in range(5):
        a=-math.pi/2+k*2*math.pi/5; disc(g,round(cx+3.4*math.cos(a)),round(cy+3.4*math.sin(a)),2,base)
    for k in range(5):
        a=-math.pi/2+k*2*math.pi/5; g[(round(cx+3.4*math.cos(a)),round(cy+3.4*math.sin(a))-1)]=light
    disc(g,cx,cy,1,center); return g,15,15
def daisy(petal,center):
    g={}; cx=cy=7
    for k in range(8):
        a=k*math.pi/4
        for r in (3,4,5): g[(round(cx+r*math.cos(a)),round(cy+r*math.sin(a)))]=petal
    disc(g,cx,cy,2,center); g[(cx-1,cy-1)]='#fff3a0'; return g,15,15
def ipe(c1,c2):
    g={}
    for x,y in [(2,12),(3,11),(4,10),(5,9),(6,8),(7,7),(8,6),(9,5),(10,4)]: g[(x,y)]='#5a3a22'
    for (cx,cy,r,c) in [(3,9,2,c1),(7,5,2,c2),(10,2,2,c1),(11,7,2,c2),(6,11,2,c2),(13,5,1,c1),(1,6,1,c2)]: disc(g,cx,cy,r,c)
    for x,y in [(4,12),(5,13),(9,9),(10,10)]: g[(x,y)]=GM
    return g,16,16
def bells(c1,c2):
    g={}
    for x,y in [(7,15),(7,14),(7,13),(7,12),(7,11),(7,10),(8,9),(9,8),(10,8)]: g[(x,y)]=GM
    for cx,cy in [(4,6),(10,10),(11,5)]:
        for dy,w in [(0,1),(1,2),(2,3)]:
            for dx in range(-w,w+1): g[(cx+dx,cy+dy)]=c1
        g[(cx,cy+3)]=c2; g[(cx,cy-1)]=GM
    return g,16,16
def rosette(c1,c2):
    g={}; cx=cy=8
    for k in range(8):
        a=k*math.pi/4
        for r in range(2,7): g[(round(cx+r*math.cos(a)),round(cy+r*math.sin(a)))]=c1 if r<5 else c2
    disc(g,cx,cy,1,'#ffd34a'); return g,17,17
def tulip(c1,c2):
    g={}
    for y in range(8,16): g[(5,y)]=GM
    for pts in [[(3,12),(4,11),(4,10)],[(7,13),(6,12),(6,11)]]:
        for p in pts: g[p]=GL
    for y,w in [(1,1),(2,2),(3,2),(4,2),(5,2),(6,1)]:
        for dx in range(-w,w+1): g[(5+dx,y)]=c1
    g[(3,2)]=c2; g[(5,1)]=c2; g[(7,2)]=c2; g[(5,3)]=c2
    for x in (4,5,6): g[(x,7)]=GM
    return g,11,16
def spike(c1,c2):
    g={}
    for y in range(7,16): g[(5,y)]=GM
    for y in range(0,8):
        for dx in ((0,) if y in (0,) else (-1,0,1) if y%2 else (-1,1)): g[(5+dx,y)]=c1 if (y+dx)%2 else c2
    g[(3,10)]=GL; g[(2,9)]=GL; g[(7,12)]=GL; g[(8,11)]=GL
    return g,11,16
def cluster():
    g={}
    for x,y,c in [(4,5,'#f7b6d2'),(9,4,'#ffe27a'),(7,9,'#ffffff'),(12,8,'#c9a6f0'),(3,11,'#ff9a6a')]:
        disc(g,x,y,1,c); g[(x,y-2)]=c; g[(x,y+2)]=c; g[(x-2,y)]=c; g[(x+2,y)]=c; g[(x,y)]='#ffd34a'
    for x,y in [(6,7),(8,6),(5,8),(10,10),(5,13),(6,14)]: g[(x,y)]=GM
    return g,16,16
FL=[('flor-1',five('#e0559a','#f48fc0','#ffd34a')),('flor-2',daisy('#ffffff','#f2b705')),('flor-3',ipe('#ffcf2e','#f5a800')),
 ('flor-4',bells('#8a5cd0','#c7a6f5')),('flor-5',rosette('#d9342b','#f06a3a')),('flor-6',tulip('#ff7a2e','#ffb066')),
 ('flor-7',spike('#9a6fe0','#cbb0f7')),('flor-8',cluster()),('flor-9',five('#f4f0ff','#ffffff','#e0559a')),('flor-10',ipe('#e86aa8','#f7a3cc'))]
for n,(g,W,H) in FL: write(f'{OUT}/{n}.svg',W,H,g)
# ---------- waterfalls ----------
RK=['#23262f','#313745','#40485a','#556073','#6b7689']
def noise1(rng,n,smooth=3):
    v=[rng.random() for _ in range(n+smooth*2)]
    return [sum(v[i:i+smooth*2+1])/(smooth*2+1) for i in range(n)]
def fall(seed,frame,mirror):
    rng=random.Random(seed); W=H=72; g={}
    base=60  # waterline
    # rock top heightfield: tall at outer (x=0), slopes to ground at inner edge, irregular
    nz=noise1(rng,W,2); nz2=noise1(rng,W,1)
    top=[]
    for x in range(W):
        t=x/(W-1)
        h=6+ (t**1.35)*(base-12) + (nz[x]-0.5)*14 + (nz2[x]-0.5)*4
        top.append(int(max(2,min(base+2,h))))
    fx0,fx1=24,38  # fall lip columns (top of the pour)
    bend=15  # how far the fall leans toward the outer corner at the base
    def col_at(y):
        t=max(0,min(1,(y-12)/(base-12)))
        off=int(round(bend*(t**1.6)))
        return fx0-off, fx1-off
    notch=top[fx0-1]
    for x in range(fx0-3,fx1+4):
        top[x]=max(top[x], 14+ (0 if fx0<=x<fx1 else 2))
    wob=lambda x,y: (math.sin(x*0.9+y*0.37)+math.sin(x*0.31-y*0.8))*.5
    for x in range(W):
        for y in range(top[x],base+1):
            d=y-top[x]; n=rng.random()
            lvl=3 if d<2 else 2 if n<.6 else 1
            if (x*7+y*13)%11==0: lvl=max(1,lvl-1)
            if x<fx0-2 and n>.9: lvl=min(4,lvl+1)
            # shade near fall (cave dark) 
            if fx0-3<=x<fx0 or fx1<=x<fx1+3: lvl=max(0,lvl-1)
            g[(x,y)]=RK[lvl]
        g[(x,top[x])]=RK[0] if rng.random()<.8 else RK[1]
    # moss patches on face and top vegetation
    for x in range(W):
        if fx0-1<=x<=fx1: continue
        for k in range(rng.randint(1,4)):
            y=top[x]-k
            if y>=0: g[(x,y)]=rng.choice([GD,GM,GM,GL]) if rng.random()<.8 else GD
        if rng.random()<.25: # hanging vine
            for k in range(rng.randint(2,7)):
                y=top[x]+1+k
                if (x,y) in g and y<base-4: g[(x,y)]=GM if k%2 else GD
    for _ in range(40):
        x=rng.randrange(W); y=rng.randrange(8,base-2)
        if (x,y) in g and g[(x,y)] in RK and not(fx0-2<x<fx1+2):
            for dx,dy in [(0,0),(1,0),(0,1),(-1,0)]:
                if (x+dx,y+dy) in g and g[(x+dx,y+dy)] in RK[1:4]: g[(x+dx,y+dy)]=rng.choice([GD,GM])
    # waterfall body with volume, curving toward the outer corner
    for y in range(12,base):
        ca,cb=col_at(y)
        for x in range(ca,cb):
            col=RK[0]
            edge=min(x-ca,cb-1-x)
            if edge==0: col='#2f7fb0'
            elif edge==1: col='#4a9fd0'
            else: col='#6cc0e6'
            streak=((x*3+ (y+frame*3)//2*5 + int(wob(x,y)*2)) % 7)
            if edge>=2 and streak in (0,1): col='#bfeaf8' if streak==0 else '#8fd3f0'
            if edge>=2 and streak==4 and (y+frame*4)%9<3: col='#ffffff'
            if edge>=1 and (x+y//3)%5==0 and (y//2+frame)%2: col='#a6e0f4'
            g[(x,y)]=col
    # lip of fall
    for x in range(fx0-1,fx1+1): g[(x,11)]='#8fd3f0'; g[(x,12)]=g.get((x,12),'#c8eefa')
    # ground + pool
    for x in range(W):
        gy=base+rng.randint(0,2)
        for y in range(gy,H):
            g[(x,y)]=GD if y-gy<2 else ('#3a2f26' if rng.random()<.2 else '#2e5a35')
    ca,cb=col_at(base); cxp=(ca+cb)//2
    for y in range(base-1,base+9):
        half=int(17*math.sqrt(max(0,1-((y-(base+3))/6.5)**2)))
        for x in range(cxp-half,cxp+half+1):
            d=abs(x-cxp)/(half+1)
            c='#2f7fb0' if d>.85 else '#4a9fd0' if d>.6 else '#6cc0e6'
            if (x+y*2+frame*2)%6==0: c='#c8eefa'
            g[(x,y)]=c
    # foam and splash
    for x in range(cxp-9,cxp+10):
        for y in range(base-3,base+3):
            if rng.random()<.75-abs(x-cxp)*.05-abs(y-base)*.08: g[(x,y)]='#ffffff' if rng.random()<.7 else '#c8eefa'
    for _ in range(26):
        a=rng.random()*math.pi; r=rng.uniform(6,16)
        x=int(cxp+r*math.cos(a)*1.1); y=int(base-2-abs(math.sin(a))*r*0.55)
        g[(x,y)]='#e8f9ff'
    # foreground ferns and flowers at ground
    for _ in range(14):
        x=rng.randrange(W); 
        if cxp-18<x<cxp+18: continue
        y0=base+1
        for k in range(rng.randint(3,7)):
            g[(x+(k//3)*(1 if rng.random()<.5 else -1),y0-k)]=rng.choice([GM,GL,GD])
    for _ in range(6):
        x=rng.randrange(W); y=base-rng.randint(0,2)
        if cxp-18<x<cxp+18: continue
        g[(x,y)]=rng.choice(['#f48fc0','#ffd34a','#ffffff','#c7a6f5'])
    if mirror: g={(W-1-x,y):c for (x,y),c in g.items()}
    return g,W,H
for n,seed,mir in [('cachoeira-1',11,False),('cachoeira-2',23,True)]:
    for f in (0,1):
        g,W,H=fall(seed,f,mir); write(f'{OUT}/{n}{"" if f==0 else "-b"}.svg',W,H,g)
print('done')
