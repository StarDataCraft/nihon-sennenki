"""作品で使う文字だけに書体を絞る。元のTTFの場所を環境変数 FONT_SRC で指定する。"""
import glob,os,re,subprocess,sys
src=os.environ.get('FONT_SRC','/home/claude/work/ref'); t=''
for p in glob.glob('src/**/*.*',recursive=True):
    if p.endswith(('.json','.tsx','.ts','.css')) and 'regions.json' not in p: t+=open(p,encoding='utf-8').read()
t+=''.join(re.sub(r'"d":"[^"]*"','',open('src/content/regions.json',encoding='utf-8').read()))
t+=''.join(chr(c) for c in list(range(0x20,0x7f))+list(range(0x3041,0x30ff)))+'０１２３４５６７８９、。「」『』・ー〜（）！？…×−＋→←↑↓✓'
# 日付・声かけに使いそうな常用漢字も少し足す
open('/tmp/chars.txt','w').write(''.join(sorted(set(t))))
def f(pat): return glob.glob(f'{src}/**/{pat}',recursive=True)[0]
for pat,out,txt in [('BIZUDPGothic_400Regular.ttf','biz-400',None),('BIZUDPGothic_700Bold.ttf','biz-700',None),('ShipporiMincho_700Bold.ttf','shippori-700',None)]:
    subprocess.check_call([sys.executable,'-m','fontTools.subset',f(pat),'--text-file=/tmp/chars.txt','--flavor=woff2','--layout-features=*',f'--output-file=src/fonts/{out}.woff2'])
    print(out,os.path.getsize(f'src/fonts/{out}.woff2'))
