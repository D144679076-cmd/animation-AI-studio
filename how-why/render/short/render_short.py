import json,subprocess,sys,os
from multiprocessing import Process
FPS=12
lang=sys.argv[1] if len(sys.argv)>1 else 'vi'
src=open('timeline.js',encoding='utf-8').read(); tl=json.loads(src[len('window.TL='):-1])
N=int(tl['total']*FPS); W=int(sys.argv[2]) if len(sys.argv)>2 else 2
os.makedirs('chunks',exist_ok=True)
def work(k,a,b):
    from playwright.sync_api import sync_playwright
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',f'chunks/c{k}.mp4'],stdin=subprocess.PIPE)
    with sync_playwright() as p:
        br=p.chromium.launch(); pg=br.new_page(viewport={'width':1080,'height':1920})
        pg.goto('file://'+os.path.abspath('player_short.html')); pg.wait_for_timeout(400)
        for f in range(a,b):
            pg.evaluate(f"draw({f/FPS})"); ff.stdin.write(pg.screenshot(type='jpeg',quality=88))
            if f%600==0: print(k,f,flush=True)
        br.close()
    ff.stdin.close(); ff.wait()
step=(N+W-1)//W; ps=[Process(target=work,args=(k,k*step,min(N,(k+1)*step))) for k in range(W)]
[p.start() for p in ps]; [p.join() for p in ps]
open('chunks/list.txt','w').write(''.join(f"file 'c{k}.mp4'\n" for k in range(W)))
os.makedirs('out',exist_ok=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i','chunks/list.txt','-vf',f'setpts=N/({FPS}*TB)','-r',str(FPS),'-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',f'out/two_four_stroke.{lang}.9x16.draft.mp4'],check=True)
print('XONG',N)
