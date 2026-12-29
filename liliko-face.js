// ===== DEFTERİN SOL SAYFASI: ürkütücü yüz =====
(function () {
    const book = document.getElementById("book");
    const css = document.createElement("style");
    css.textContent = `
    #facePage {
        position: absolute; display: none; overflow: hidden; pointer-events: none;
        /* sol sayfanın yeri: openbook.png'ye göre bunları ayarla */
        left: 12.5%; top: 8%; width: 37.5%; height: 85%;
    }
    #book.open #facePage { display: block; }
    #faceStage {
        position: absolute; left: 0; right: 0; top: 48%; transform: translateY(-50%);
        aspect-ratio: 1 / 1;
    }
    #facePage img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; user-select: none; }
    #faceStage .pupil { transition: transform .12s ease-out; transform: translateY(2px); }
    #faceStage .q { opacity: 0; }
    #faceStage.blank .expr { visibility: hidden; }
    #faceStage.blank .q { opacity: 1; animation: qShake .18s steps(2) infinite; }
    #faceStage.glitch { animation: glitch .24s steps(3); }
    #facePage .hand { opacity: 0; transform: translateY(40%); transition: transform 1.4s cubic-bezier(.2,.7,.2,1), opacity .8s; }
    #facePage .hand.on { opacity: 1; transform: none; animation: handSway 4s ease-in-out 1.4s infinite; }
    @keyframes handSway { 50% { transform: translateY(-2%) rotate(2deg); } }
    @keyframes qShake { 50% { transform: translate(2%, -1%) skewX(3deg); } }
    @keyframes glitch {
        30% { transform: translate(-2%, -50%) skewX(6deg); filter: invert(1); }
        65% { transform: translate(2%, -50%); filter: contrast(2.5); }
    }`;
    document.head.appendChild(css);

    const page = document.createElement("div");
    page.id = "facePage";
    // hepsi 1200x1200: olduğu gibi üst üste (sıra = alttan üste)
    const layer = (name, cls = "") => `<img class="${cls}" src="face/${name}.png" alt="">`;
    page.innerHTML = '<div id="faceStage">' +
        layer("face") + layer("nose", "expr") + layer("dudak", "expr lips") +
        layer("pupils", "expr pupil") + layer("eyes", "expr") + layer("hair") +
        layer("question", "q") + layer("cigarette1", "hand on") + layer("cigarette2", "hand") +
        '</div>';
    book.appendChild(page);

    const stage = page.querySelector("#faceStage");
    const lips = page.querySelector(".lips");
    const pupil = page.querySelector(".pupil");
    const hands = page.querySelectorAll(".hand");
    const LIPS = ["dudak", "dudak1", "dudak3", "vampir"].map(n => `face/${n}.png`);
    LIPS.concat("face/question.png").forEach(src => new Image().src = src);

    const rnd = (a, b) => a + Math.random() * (b - a);
    // rastgele aralıklarla tekrar eder, sadece defter açıkken çalışır
    function every(min, max, fn) {
        setTimeout(function tick() {
            if (book.classList.contains("open")) fn();
            setTimeout(tick, rnd(min, max));
        }, rnd(min, max));
    }
    function glitch() {
        stage.classList.remove("glitch");
        void stage.offsetWidth;
        stage.classList.add("glitch");
    }

    // göz bebekleri fareyi takip eder
    const LOOK_X = 1;      // en fazla sağa-sola kayma (%)
    const LOOK_Y = 0.4;    // en fazla yukarı-aşağı kayma (%)
    const DOWN = 2;        // göz bebeklerini aşağı indirme (px)
    const EYE_Y = 0.4;     // gözlerin karedeki yüksekliği (0 = üst, 1 = alt)
    window.addEventListener("pointermove", e => {
        if (!book.classList.contains("open")) return;
        const r = stage.getBoundingClientRect();
        const clamp = v => Math.max(-1, Math.min(1, v));
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2));
        const dy = clamp((e.clientY - (r.top + r.height * EYE_Y)) / (r.height / 2));
        pupil.style.transform = `translate(${dx * LOOK_X}%, calc(${dy * LOOK_Y}% + ${DOWN}px))`;
    });
    // dudaklar
    let lip = 0;
    every(1500, 3500, () => {
        lip = (lip + 1 + Math.floor(Math.random() * (LIPS.length - 1))) % LIPS.length;
        lips.src = LIPS[lip];
    });
    // sigaralı eller sırayla çıkar
    every(5000, 7000, () => hands.forEach(h => h.classList.toggle("on")));
    // bazen ifadeler silinir, soru işareti belirir
    every(7000, 13000, () => {
        glitch();
        stage.classList.add("blank");
        setTimeout(() => { glitch(); stage.classList.remove("blank"); }, 1800);
    });
})();
