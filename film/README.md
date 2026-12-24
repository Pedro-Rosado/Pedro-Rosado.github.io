# CV film

Source of `assets/cv-film.mp4`: a 60-second animation drawn on a canvas, where every frame is a function of time.

- `film.js`: the scenes and the timeline. Open `film.html#play` in a browser for a silent preview.
- `music.py`: the soundtrack and effects, synthesised with NumPy, cued to the picture (120 BPM).
- `poster.js`: the cover image shown before the film plays.
- `render.js`: renders 3,600 frames with Playwright and ffmpeg into `out/p0.mp4` to `out/p3.mp4`.

```bash
cd film && mkdir -p out && python3 music.py && node render.js
printf "file p%d.mp4\n" 0 1 2 3 > out/list.txt
ffmpeg -y -f concat -i out/list.txt -i music.wav -af "loudnorm=I=-15:TP=-1.5,aresample=48000" \
  -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart ../assets/cv-film.mp4
```

Typeface: Inter Display (SIL Open Font License). Logos: Simple Icons (CC0).
