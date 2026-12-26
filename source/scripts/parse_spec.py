"""開発指示書の一覧から、収録予定（未完成）の項目名だけを取り出す。完成済みの項目とは別ファイルにして区別する。"""
import re, json, sys
L=[re.sub(r'^\s*\d+\t','',l).strip() for l in open(sys.argv[1],encoding='utf-8')]
cat={};topics={};gal={};cur=None;mode=None;chap=0
names={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}
g=None;sec=''
for l in L:
    m=re.match(r'^(\d+)\.\s+(.+)$',l)
    if m and not l.startswith('*'): sec=m.group(1) if int(m.group(1))<=23 else sec
    m=re.match(r'^第(.)章：(.+)$',l)
    if m: chap=names[m.group(1)];topics[chap]=[];mode='ch';continue
    m=re.match(r'^([A-K])\. (.+)$',l)
    if m: cur=m.group(1);cat[cur]={'name':m.group(2),'items':[]};mode='cat';continue
    if l in('数学と科学','工学と技術','文学と思想','暮らしと自然の知恵'): g=l;gal[g]=[];mode='gal';continue
    if l.startswith('6. 知の日本史') or l.startswith('4. 日本美術') or l.startswith('5. 日本の美意識') or l.startswith('7. 日本列島'): mode=None
    if l.startswith('各スタイルに以下'): mode=None
    if l.startswith('* '):
        t=l[2:]
        if mode=='ch': topics[chap].append(t)
        elif mode=='cat': cat[cur]['items'].append(t)
        elif mode=='gal': gal[g].append(t)
json.dump({'styles':cat,'topics':topics,'galleries':gal},open('src/content/catalog.json','w'),ensure_ascii=False,indent=0)
print({k:len(v['items']) for k,v in cat.items()},{k:len(v) for k,v in topics.items()},{k:len(v) for k,v in gal.items()})
