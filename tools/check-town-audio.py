"""Decode the active score and creature exports; keep the listening limitation explicit."""
import json,re,subprocess
from pathlib import Path
tracks=['nerves-main','last-admission','district-school','district-police','district-firehouse','district-park']
families=['lingering','watchful','huddled','rehearsed','burdened','drifting','deferred','remembered','hollow_warden','absentee','redactor','backdraft','usher']
result=[]
for name in tracks+['enemy-'+v for v in families]:
 p=Path('assets/audio')/(name+'.mp3')
 meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=sample_rate,channels','-of','json',str(p)]))
 r=subprocess.run(['ffmpeg','-hide_banner','-i',str(p),'-af','astats=metadata=1:reset=0,silencedetect=noise=-60dB:d=1.5','-f','null','-'],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,text=True)
 if r.returncode:raise RuntimeError('Decode failed '+name)
 peaks=[float(x) for x in re.findall(r'Peak level dB: ([-\d.]+)',r.stderr)];rms=[float(x) for x in re.findall(r'RMS level dB: ([-\d.]+)',r.stderr)]
 item={'file':str(p),'duration':float(meta['format']['duration']),'peakDb':max(peaks),'rmsDb':rms[-1],'decodes':True,'channels':meta['streams'][0]['channels']};result.append(item)
 if item['peakDb']>=0:raise RuntimeError('Clipping export '+name)
 print(name,round(item['peakDb'],2),flush=True)
Path('/tmp/town-audio-audit.json').write_text(json.dumps({'files':result,'listeningVerified':False,'reason':'Audio input is unavailable in this execution environment'},indent=2)+'\n')
