// Render the film's poster: node film/poster.js poster.png  (room is left in the centre for the play button)
const { chromium } = require("playwright"), fs = require("fs");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto("file://" + __dirname + "/film.html");
  await p.evaluate(() => ready);
  const url = await p.evaluate(() => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; bg(A);
    dot(1500, 330, 230, "#ffb63d");
    for (let i = 0; i < 46; i++) dot(rnd(i) * 1920, rnd(i + 80) * 800, 6 + rnd(i + 20) * 12, "#ffb63d");
    for (let i = 0; i < 5; i++) { g.fillStyle = "#f28f00"; g.beginPath(); g.ellipse(i * 520, 1120, 520, 300 + rnd(i) * 150, 0, 0, TAU); g.fill(); }
    rr(330, 850, 1260, 600, 36, K);
    T("My CV, in 60 seconds.", 960, 270, 150, { al: "center", c: K, w: 900 });
    hero(560, 850, 92, { c: K, lx: .8, ly: -.3, smile: true });
    icon(3, 1370, 850, 0);
    return cv.toDataURL("image/png");
  });
  fs.writeFileSync(process.argv[2], Buffer.from(url.split(",")[1], "base64"));
  await b.close();
})();
