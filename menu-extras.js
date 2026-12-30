(function () {
    // ===== YERLER (dünya koordinatı, px): x = soldan, y = üstten, w = genişlik, h = yükseklik =====
    // Sayfayı sonuna ?duzenle ekleyerek aç: kutuları sürükle, yeni x ve y ekranda yazar.
    const POS = {
        house: { x: 136, y: 43, w: 515, h: 550 },  // tıklanabilir ev
        sign: { x: 665, y: 6, w: 260 },          // tabela
        news: { x: 490, y: 880, w: 130, h: 100 },  // yerdeki gazete
        msg: { x: 1228, y: 28, w: 500, h: 559 },  // mesaj kutusu (limuzinin solu)
        boombox: { x: 965, y: 540, w: 230 },
        cdbook: { x: 813, y: 575, w: 150 }
    };
    const SONG = "spotify:track:6urCAbunOQI4bLhmGpX7iS";

    const css = document.createElement("style");
    css.textContent = `
    @font-face { font-family: "Angelica"; src: url("Angelica.ttf"); }
    @font-face { font-family: "Serif4"; src: url("Serif4.ttf"); }
    .x { position: absolute; user-select: none; }
    .x img { display: block; width: 100%; -webkit-user-drag: none; }
    .hot { cursor: pointer; border-radius: 30px; }
    #house { animation: glow 1.8s infinite ease-in-out; }
    #news:hover { box-shadow: 0 0 40px 8px rgba(255,255,255,.55), inset 0 0 40px rgba(255,255,255,.35); }

    
    #sign span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    font: 54px "Angelica", cursive; color: #3b2a1a; text-align: center;
    -webkit-text-stroke: 6px #fff; paint-order: stroke fill;
    transform: translateY(40px); }
    #sign i { position: absolute; width: 12px; height: 12px; margin: -6px; border-radius: 50%;
        background: #ffe45c; box-shadow: 0 0 10px 4px #ffcc00; animation: twinkle 1s infinite alternate; }
    #sign i:nth-of-type(even) { animation-delay: -1s; }
    @keyframes twinkle { from { opacity: .25; transform: scale(.7); } to { opacity: 1; transform: scale(1.15); } }

    #unlem { position: absolute; left: 85%; top: 0px; width: 90px; opacity: 0; transition: .2s; pointer-events: none; }
    #news:hover #unlem { opacity: 1; transform: translateY(-8px); }

    #feedArrow { display: none; }
    .bubble, .bubble * { font-family: "Serif4", serif !important; }

    #cdbook { cursor: grab; touch-action: none; }
    #balon { position: absolute; bottom: 90%; left: -100%; width: 330px; opacity: 0; transition: .25s; pointer-events: none; }
    #cdbook:hover #balon { opacity: 1; }
    #balon span { position: absolute; inset: 12% 12% 22%; display: flex; align-items: center;
        justify-content: center; text-align: center; font: 22px "Serif4", serif; color: #222; }
    #cd { position: fixed; width: 110px; transform: translate(-50%,-50%); pointer-events: none; z-index: 50; display: none; }
    #boombox.playing img { animation: beat .5s infinite; }
    @keyframes beat { 50% { transform: scale(1.05); } }
    #spotify { position: fixed; right: 16px; bottom: 16px; width: 320px; z-index: 20; visibility: hidden; }
    #spotify.on { visibility: visible; }

    #paper { display: none; position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,.7);
        align-items: center; justify-content: center; }
    #paper article { position: relative; width: min(620px, 90vw); max-height: 85vh; overflow: auto;
        background: #efe6cf; color: #222; padding: 30px; font-family: "Serif4", serif; box-shadow: 0 20px 60px #000; }
    #paper h1 { text-align: center; border-block: 4px double #222; margin-top: 0; }
    #paper .cols { columns: 2 220px; text-align: justify; }
    #paper button { position: absolute; right: 8px; top: 6px; border: 0; background: none; font-size: 20px; cursor: pointer; }`;
    document.head.appendChild(css);

    const world = document.getElementById("world");
    const player = document.getElementById("player");
    function make(id, p, html = "", cls = "") {
        const el = document.createElement("div");
        el.id = id;
        el.className = "x " + cls;
        el.innerHTML = html;
        el.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px;` + (p.h ? `height:${p.h}px` : "");
        world.insertBefore(el, player);   // karakter önlerinden yürür
        return el;
    }

    const house = make("house", POS.house, "", "hot");
    const sign = make("sign", POS.sign, '<img src="tabela.png" alt=""><span>Kitchen Kiss</span>', "hot");
    house.onclick = () => location.href = "kiss.html";

    // ışıklar tabelanın gerçek şeklini izler
    const pic = sign.querySelector("img");
    function lights() {
        const COUNT = 24;   // ampul sayısı
        const W = pic.naturalWidth, H = pic.naturalHeight;
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const g = c.getContext("2d");
        g.drawImage(pic, 0, 0);
        const a = g.getImageData(0, 0, W, H).data;
        const pts = [];
        for (let k = 0; k < 360; k++) {   // merkezden her yöne bakıp kenarı bul
            const t = k * Math.PI / 180;
            for (let r = Math.hypot(W, H) / 2; r > 0; r--) {
                const x = Math.round(W / 2 + Math.cos(t) * r);
                const y = Math.round(H / 2 + Math.sin(t) * r);
                if (x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 100) {
                    pts.push([x, y]);
                    break;
                }
            }
        }
        const len = pts.map((p, i) => {
            const q = pts[(i + 1) % pts.length];
            return Math.hypot(q[0] - p[0], q[1] - p[1]);
        });
        const step = len.reduce((s, v) => s + v, 0) / COUNT;
        let done = 0, next = 0;
        pts.forEach((p, i) => {
            if (done >= next) { light(p[0] / W * 100, p[1] / H * 100); next += step; }
            done += len[i];
        });
    }
    if (pic.complete && pic.naturalWidth) lights(); else pic.onload = lights;
    function light(x, y) {
        const i = document.createElement("i");
        i.style.cssText = `left:${x}%;top:${y}%`;
        sign.appendChild(i);
    }

    // ----- gazete -----
    const news = make("news", POS.news, '<img id="unlem" src="' + (matchMedia("(max-width: 900px), (pointer: coarse)").matches ? "mobile/unlem.webp" : "unlem.png") + '" alt="">', "hot");
    const paper = document.createElement("div");
    paper.id = "paper";
    paper.innerHTML = `<article><button>✕</button>
        <h1>THE LILIKO TIMES</h1><h2>Headline goes here</h2>
        <div class="cols"><p>Write your article here.</p></div></article>`;
    document.body.appendChild(paper);
    news.onclick = () => paper.style.display = "flex";
    paper.onclick = e => { if (e.target === paper || e.target.tagName === "BUTTON") paper.style.display = "none"; };
    addEventListener("keydown", e => { if (e.key === "Escape") paper.style.display = "none"; });

    // ----- boombox, cd kitabı, şarkı -----
    const boombox = make("boombox", POS.boombox, '<img src="boombox.png" alt="">');
    const book = make("cdbook", POS.cdbook, `<img src="cd book.png" alt="">
        <div id="balon"><img src="balon.png" alt=""><span>take out a cd and drag it inside the boombox!</span></div>`);
    const cd = document.createElement("img");
    cd.id = "cd";
    cd.src = "cd.png";
    document.body.appendChild(cd);

    const box = document.createElement("div");
    box.id = "spotify";
    box.innerHTML = "<div></div>";
    document.body.appendChild(box);
    let song = null;
    window.onSpotifyIframeApiReady = api => api.createController(box.firstChild,
        { uri: SONG, width: 320, height: 80 }, c => song = c);
    const sp = document.createElement("script");
    sp.src = "https://open.spotify.com/embed/iframe-api/v1";
    document.body.appendChild(sp);

    let holding = false;
    const move = e => { cd.style.left = e.clientX + "px"; cd.style.top = e.clientY + "px"; };
    book.addEventListener("pointerdown", e => {
        e.preventDefault();
        holding = true;
        cd.style.display = "block";
        move(e);
    });
    addEventListener("pointermove", e => { if (holding) move(e); });
    addEventListener("pointercancel", () => { holding = false; cd.style.display = "none"; });
    addEventListener("pointerup", e => {
        if (!holding) return;
        holding = false;
        cd.style.display = "none";
        const r = boombox.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        boombox.classList.add("playing");
        document.body.classList.add("cdUsed");   // telefonda ipucu balonu kaybolsun
        box.classList.add("on");
        if (song) song.play();
    });

    // ----- yerleştirme modu (?duzenle) -----
    if (location.search.includes("duzenle")) {
        document.querySelectorAll("#world .x").forEach(el => {
            el.style.outline = "3px dashed red";
            el.onclick = null;
            el.addEventListener("pointerdown", down => {
                down.stopImmediatePropagation();
                down.preventDefault();
                const s = world.getBoundingClientRect().width / 2992;
                const x = el.offsetLeft, y = el.offsetTop;
                const drag = e => {
                    el.style.left = Math.round(x + (e.clientX - down.clientX) / s) + "px";
                    el.style.top = Math.round(y + (e.clientY - down.clientY) / s) + "px";
                    document.title = el.id + " x:" + el.offsetLeft + " y:" + el.offsetTop;
                    info.textContent = document.title;
                };
                addEventListener("pointermove", drag);
                addEventListener("pointerup", () => removeEventListener("pointermove", drag), { once: true });
            }, true);
        });
        const info = document.createElement("div");
        info.style.cssText = "position:fixed;left:10px;top:10px;z-index:200;background:#fff;padding:8px";
        info.textContent = "Kutuları sürükle (karakteri yürüterek dünyayı kaydır)";
        document.body.appendChild(info);
    }
})();
