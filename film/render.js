// Render frames in parallel pages; each worker pipes its slice to ffmpeg. 60 fps, 3600 frames.
const {chromium}=require('playwright'),{spawn}=require('child_process');const N=3600,W=4;
(async()=>{await Promise.all([...Array(W).keys()].map(async w=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+__dirname+'/film.html');await p.evaluate(()=>ready);
const f=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',`out/p${w}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=w*N/W;i<(w+1)*N/W;i++){const d=await p.evaluate(t=>frame(t,.93),i/60);if(!f.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()}))})()
