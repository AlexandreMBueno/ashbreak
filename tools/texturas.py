#!/usr/bin/env python3
"""Baixa superfícies do Poly Haven (CC0) e grava cor, relevo e ARM em assets/real/tex.
uso: python3 tools/texturas.py nome [nome...]   → imprime a cor média de cada foto, usada em src/materiais.js"""
import io,json,sys,urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
SAI=Path(__file__).resolve().parent.parent/'assets/real/tex';LADO=1024
def pega(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'texture-fetch/1.0'}),timeout=60).read()
def media(im):
    p=im.convert('RGB').resize((64,64),Image.BOX).getdata();f=lambda v:(v/255/12.92 if v<=10 else ((v/255+.055)/1.055)**2.4)
    return [round(sum(f(q[i]) for q in p)/4096,3) for i in range(3)]
def uma(n):
    a=json.loads(pega('https://api.polyhaven.com/files/'+n));o=n
    for s,c,q in(('d',('Diffuse','diff'),84),('n',('nor_gl',),86),('a',('arm','ARM'),78)):
        k=next((x for x in c if x in a),None)
        if not k:return n+': falta '+s+' '+str(list(a))
        r=a[k].get('2k') or a[k]['1k'];im=Image.open(io.BytesIO(pega(r['jpg']['url']))).convert('RGB').resize((LADO,LADO),Image.LANCZOS)
        if s=='d':o+=':'+str(media(im)).replace(' ','')
        im.save(SAI/f'{n}_{s}.webp',quality=q,method=5)
    return o+','
if __name__=='__main__':
    with ThreadPoolExecutor(6) as p:
        for r in p.map(uma,sys.argv[1:]):print(r,flush=True)
