"""Decode and check the deliverable. Run from any directory with python3 -B."""
import csv
import hashlib
import io
import json
from datetime import datetime
from itertools import groupby
import subprocess

import numpy as np
from PIL import Image, ImageDraw
from render_v2 import OUT, FRAMES, FPS, WIN, G0, G1, STATES, pin, render_frame
import render_art as art

FINAL = OUT/'final.mp4'
DECODED = OUT/'allframes'


def run(*args):
    return subprocess.check_output(args)


def probe(*args):
    return json.loads(run('ffprobe','-v','error',*args,'-of','json',FINAL))


def decoded(i):
    with Image.open(DECODED/f'{i:03d}.png') as im:
        return im.convert('RGB')


def ocr_line(im, box):
    buf = io.BytesIO()
    im.crop(box).save(buf,format='PNG')
    text = subprocess.run(['tesseract','stdin','stdout','--psm','7'],input=buf.getvalue(),
                          check=True,capture_output=True).stdout.decode()
    return ' '.join(text.split())


def signature(im, box, size):
    return np.asarray(im.crop(box).resize(size,Image.Resampling.BOX)).astype(np.int16)


def mae(a,b):
    return float(np.mean(np.abs(a-b)))


def main():
    p = probe('-count_frames','-show_streams','-show_format')
    v,a = p['streams']
    assert [v[k] for k in ('codec_name','pix_fmt','width','height','r_frame_rate','avg_frame_rate','nb_read_frames')] == [
        'h264','yuv420p',1080,1920,'60/1','60/1','300']
    assert [a[k] for k in ('codec_name','sample_rate','channels','channel_layout')] == ['aac','48000',2,'stereo']
    assert all(float(s['duration'])==5 and float(s['start_time'])==0 for s in [v,a,p['format']])
    assert FINAL.stat().st_size < 46_000_000
    timestamps = probe('-select_streams','v','-show_frames','-show_entries','frame=best_effort_timestamp_time')['frames']
    assert len(timestamps)==FRAMES
    assert all(abs(float(f['best_effort_timestamp_time'])-i/FPS)<1e-6 for i,f in enumerate(timestamps))
    DECODED.mkdir(exist_ok=True)
    run('ffmpeg','-v','error','-y','-i',FINAL,'-map','0:v:0','-fps_mode','passthrough','-threads:v','4',
        '-compression_level','2','-start_number','0',DECODED/'%03d.png')
    assert sorted(f.name for f in DECODED.glob('*.png')) == [f'{i:03d}.png' for i in range(FRAMES)]

    opening = np.asarray(decoded(0))
    green = opening[445,300:800].astype(int)
    g = np.flatnonzero((green[:,1]>140)&(green[:,1]>green[:,0]+90)&(green[:,2]<145))+300
    assert list(g)==list(range(G0,G1+1)),list(g)
    shaft = opening[486:493,90:115].astype(np.int16)
    # Classify both photo and caption using independent approved v1 PNGs.
    photo_box = (84,697,793,1117)
    reason_box = (100,1294,913,1363)
    keys = []
    photos = []
    captions = []
    for i in range(45,165):
        key = art.state(i)
        if key not in keys:
            with Image.open(art.ROOT/'work/originals'/f'{i:03d}.png') as ref:
                photos.append(signature(ref,photo_box,(90,54)))
                captions.append(signature(ref,reason_box,(204,24)))
            keys.append(key)
    assert set(keys) == set(art.reasons)|{'win'}
    photos,captions = np.stack(photos),np.stack(captions)
    selected = sorted(set(range(0,300,2))|{187,299})
    sheet = Image.new('RGB',(8*180,19*344),'#21182d')
    draw = ImageDraw.Draw(sheet)
    rows = []
    winners = []
    in_green = []
    worst_art_error = 0
    for i in range(FRAMES):
        im = decoded(i)
        ar = np.asarray(im)
        belt = ar[486:493,75:942].astype(np.int16)
        windows = np.lib.stride_tricks.sliding_window_view(belt,25,axis=1).transpose(1,0,3,2)
        x = 87+int(np.argmin(np.abs(windows-shaft).mean(axis=(1,2,3))))
        assert x==pin(i),(i,x,pin(i))
        inside = int(g[0])<=x<=int(g[-1])
        if inside:
            in_green.append(i)
        red,green,blue = ar[1136:1143,885:910].mean(axis=(0,1))
        if red>228 and 180<green<239 and blue<99:
            result = 'WIN'
            winners.append(i)
        else:
            assert red>223 and green<103 and blue<129,(i,red,green,blue)
            result = 'MISS'
        photo_error = abs(photos-signature(im,photo_box,(90,54))).mean(axis=(1,2,3))
        text_error = abs(captions-signature(im,reason_box,(204,24))).mean(axis=(1,2,3))
        key = keys[np.argmin(text_error)]
        assert key == keys[np.argmin(photo_error)] == STATES[i],(i,key)
        assert (key == 'win') == (result == 'WIN')
        worst_art_error = max(worst_art_error,float(photo_error.min()),float(text_error.min()))
        assert worst_art_error < 5
        rows.append([i,f'{i/FPS:.6f}',result,key,x,G0,G1,int(inside)])
        if i in selected:
            j = selected.index(i)
            sx,sy = j%8*180,j//8*344
            draw.text((sx+5,sy+3),f'{i:03d}  {result}',font=art.font(15,'mono'),
                      fill=art.GR if result=='WIN' else art.PAPER)
            sheet.paste(im.resize((180,320),Image.Resampling.LANCZOS),(sx,sy+23))
    assert winners == in_green == [WIN]
    holds = [(k,len(list(group))) for k,group in groupby(r[3] for r in rows)]
    assert len(holds)==181 and all(n in (1,2) for _,n in holds)
    assert holds[0][1]==1 and holds[0][0]!=holds[-1][0]
    assert all(art.reasons[k][1]!=art.reasons[q][1] for (k,_),(q,_) in zip(holds,holds[1:]) if 'win' not in (k,q))
    assert set(k for k,_ in holds)==set(keys)
    assert np.array_equal(np.asarray(Image.open(OUT/'win-frame.png')),np.asarray(render_frame(WIN)))
    lines = {}
    for i,box,expected in [(186,(100,1295,909,1363),'0.03s too early.'),
                           (188,(100,1295,909,1363),'0.03s too late.'),
                           (187,(184,1140,914,1225),'CONGRATS, YOU WON!'),
                           (187,(202,1246,910,1305),'comment below for a code to'),
                           (187,(202,1306,910,1377),'have free two hours on Clip Farm')]:
        actual = ocr_line(decoded(i),box)
        assert actual==expected,(i,actual,expected)
        lines.setdefault(i,[]).append(actual)
    closing = np.asarray(decoded(299))
    # Only the pin, face, miss reason, and player scrubber should change at wrap.
    fixed = np.ones(opening.shape[:2],bool)
    for x0,y0,x1,y1 in [(80,430,132,506),photo_box,reason_box,(83,1393,925,1416)]:
        fixed[y0:y1,x0:x1] = False
    wrap_mae = mae(opening[fixed].astype(np.int16),closing[fixed].astype(np.int16))
    assert wrap_mae<2 and abs(rows[-1][4]-rows[0][4])<=6
    audio = run('ffmpeg','-v','error','-i',FINAL,'-map','0:a:0','-af','atrim=end_sample=240000','-f','f32le','-')
    pcm = np.frombuffer(audio,np.float32).reshape(-1,2)
    seam = float(abs(pcm[-1]-pcm[0]).max())
    assert pcm.shape==(240000,2) and seam<.003
    measure = subprocess.run(['ffmpeg','-hide_banner','-i',FINAL,'-vn','-af',
        'loudnorm=I=-14:TP=-1:LRA=7:print_format=json','-f','null','-'],check=True,capture_output=True,text=True).stderr
    loud = json.loads(measure[measure.rfind('{'):measure.rfind('}')+1])
    assert abs(float(loud['input_i'])+14)<=.15 and float(loud['input_tp'])<=-1
    sheet.save(OUT/'run-sheet.png',compress_level=4)
    header = ['global_frame','time_s','visible_card','content','decoded_pin_center_x','green_x_min','green_x_max','inside_green']
    with (OUT/'pin-check.csv').open('w',newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(','.join(header))
    for row in rows:
        print(','.join(map(str,row)))
    summary = dict(verified_at=datetime.now().astimezone().isoformat(timespec='seconds'),win_frames=winners,
        miss_frames=FRAMES-len(winners),miss_cards=len(holds)-1,distinct_miss_reasons=len(keys)-1,
        green_frames=in_green,green_bounds=[G0,G1],neighbors=rows[186:189],outbound_crossing=rows[84:86],
        loop_pin_x=[rows[-1][4],rows[0][4]],persistent_layout_wrap_mae=wrap_mae,
        max_artwork_error=worst_art_error,ocr=lines,samples_per_channel=len(pcm),max_audio_seam_step=seam,
        integrated_lufs=float(loud['input_i']),true_peak_dbtp=float(loud['input_tp']),
        bytes=FINAL.stat().st_size,sha256=hashlib.sha256(FINAL.read_bytes()).hexdigest())
    (OUT/'verification.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary))


if __name__=='__main__':
    main()
