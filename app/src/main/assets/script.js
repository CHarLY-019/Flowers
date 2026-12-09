
(() => {

    const canvas = document.getElementById('flower');
    const ctx = canvas.getContext('2d');

    const $ = id => document.getElementById(id);

    const state = {
        mode: 'play',

        petal: '*',
        center: '♥',
        count: 8,

        rotation: 0,
        bloom: 0,

        growing: false,
        growth: 0,
        speed: 3,

        particles: [],
        saved: []
    };

    const petalOptions = [
        '*', '@', '+', 'x', 'o', '%',
        '❀', '✧', '♡', '·', '❋', '※'
    ];

    const centerOptions = [
        '♥', '♡', '@', 'O',
        '✦', '*', '+', '☼'
    ];

    // ==================================
    // CREAZIONE DEI PULSANTI DEI SIMBOLI
    // ==================================

    function makeButtons(id, items, key) {

        $(id).innerHTML = '';

        items.forEach(symbol => {

            const button = document.createElement('button');

            button.textContent = symbol;

            if (state[key] === symbol) {
                button.classList.add('selected');
            }

            button.onclick = () => {

                state[key] = symbol;

                makeButtons(id, items, key);

            };

            $(id).appendChild(button);

        });

    }

    makeButtons(
        'petalSymbols',
        petalOptions,
        'petal'
    );

    makeButtons(
        'centerSymbols',
        centerOptions,
        'center'
    );


    // ==================================
    // DIMENSIONI CANVAS
    // ==================================

    function resize() {

        const rect = canvas.getBoundingClientRect();

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        ctx.setTransform(
            dpr, 0,
            0, dpr,
            0, 0
        );

    }

    new ResizeObserver(resize).observe(canvas);


    // ==================================
    // DISEGNO E ANIMAZIONE DEL FIORE
    // ==================================

    function draw(t = 0) {

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        const cx = w / 2;
        const cy = h * 0.47;

        ctx.clearRect(0, 0, w, h);


        // PICCOLE STELLE SULLO SFONDO

        for (let i = 0; i < 32; i++) {

            const x = (i * 83 % w);
            const y = (i * 137 % h);

            ctx.fillStyle =
                `rgba(180,170,210,${
                    0.08 + 0.08 * Math.sin(t * 0.001 + i)
                })`;

            ctx.fillRect(x, y, 1.3, 1.3);

        }


        const base = Math.min(w * 0.31, 105);

        const growth = Math.min(1, state.growth);

        const pulse =
            1 +
            Math.sin(t * 0.0018) * 0.025 +
            state.bloom * 0.12;

        const petalR = base * (0.55 + growth * 0.45) * pulse;

        const orbit = base * 0.66;


        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';


        // STELO

        ctx.strokeStyle = '#79ad8c';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.78;

        ctx.beginPath();

        ctx.moveTo(cx, cy + base * 0.2);

        ctx.quadraticCurveTo(
            cx - 8,
            cy + base * 1.1,
            cx + 3,
            cy + base * 1.9
        );

        ctx.stroke();


        // FOGLIE

        ctx.font = '25px monospace';
        ctx.fillStyle = '#8bc5a0';

        ctx.fillText('/', cx - 18, cy + base * 1.13);
        ctx.fillText('\\', cx + 20, cy + base * 1.42);

        ctx.globalAlpha = 1;


        // PETALI

        for (let i = 0; i < state.count; i++) {

            const angle =
                (Math.PI * 2 * i / state.count) +
                state.rotation +
                Math.sin(t * 0.0007 + i) * 0.018;

            const x = cx + Math.cos(angle) * orbit * growth;
            const y = cy + Math.sin(angle) * orbit * growth;

            const scale =
                1 +
                state.bloom * 0.35 +
                Math.sin(t * 0.0015 + i) * 0.035;

            ctx.save();

            ctx.translate(x, y);
            ctx.rotate(angle + Math.PI / 2);

            ctx.font =
                `${Math.max(14, Math.round(22 * scale))}px monospace`;

            ctx.shadowColor = '#efaed2';
            ctx.shadowBlur = state.bloom ? 18 : 8;

            ctx.fillStyle =
                i % 3 === 0 ? '#f4c2df' : '#d99fc6';

            ctx.fillText(state.petal, 0, 0);

            ctx.restore();

        }


        // CENTRO

        ctx.shadowBlur = 18;
        ctx.shadowColor = '#f2c4dc';

        ctx.fillStyle = '#ffe0ef';
        ctx.font = 'bold 27px monospace';

        ctx.fillText(state.center, cx, cy);

        ctx.shadowBlur = 0;


        // PARTICELLE

        state.particles.forEach(p => {

            p.y -= p.v;
            p.life -= 0.012;

            ctx.globalAlpha = Math.max(0, p.life);

            ctx.fillStyle = p.color;
            ctx.font = '13px monospace';

            ctx.fillText(p.char, p.x, p.y);

        });

        state.particles =
            state.particles.filter(p => p.life > 0);

        ctx.globalAlpha = 1;


        // CRESCITA AUTOMATICA

        if (state.growing) {

            state.growth = Math.min(
                1,
                state.growth + 0.0008 * state.speed
            );

            if (state.growth >= 1) {

                state.growing = false;

                $('growToggle').textContent =
                    '↻ CRESCI ANCORA';

            }

        }

        requestAnimationFrame(draw);

    }

    requestAnimationFrame(draw);


    // ==================================
    // PARTICELLE
    // ==================================

    function burst(x, y) {

        for (let i = 0; i < 12; i++) {

            state.particles.push({

                x,
                y,

                v: 0.3 + Math.random() * 1.4,

                life: 1,

                char: ['·', '*', '+', '✧', '♡'][i % 5],

                color: [
                    '#f3b9d8',
                    '#c7b5ee',
                    '#a8d7b6'
                ][i % 3]

            });

        }

    }


    // ==================================
    // INTERAZIONE CON IL FIORE
    // ==================================

    canvas.addEventListener('pointerdown', e => {

        const rect = canvas.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        burst(x, y);

        state.bloom = 0.8;
        state.rotation += 0.08;

        $('status').textContent = [
            'Un piccolo battito.',
            'Un petalo si è svegliato.',
            'Il fiore ti ha sentito.'
        ][Math.floor(Math.random() * 3)];

        setTimeout(() => {
            state.bloom = 0;
        }, 650);

    });


    // ==================================
    // PULSANTE BLOOM
    // ==================================

    $('bloomBtn').onclick = () => {

        state.bloom = 1;

        for (let i = 0; i < 22; i++) {

            burst(
                canvas.clientWidth / 2 +
                (Math.random() - 0.5) * 100,

                canvas.clientHeight * 0.45 +
                (Math.random() - 0.5) * 100
            );

        }

        setTimeout(() => {
            state.bloom = 0;
        }, 900);

        $('status').textContent =
            'Il fiore è sbocciato ✦';

    };


    // ==================================
    // NAVIGAZIONE
    // ==================================

    document.querySelectorAll('[data-mode]')
        .forEach(button => {

            button.onclick = () => {

                state.mode = button.dataset.mode;

                document.querySelectorAll('[data-mode]')
                    .forEach(b => {

                        b.classList.toggle(
                            'active',
                            b === button
                        );

                    });

                ['play', 'create', 'grow', 'garden']
                    .forEach(mode => {

                        $(mode + 'Panel').classList.toggle(
                            'hidden',
                            mode !== state.mode
                        );

                    });

                $('hint').textContent = {

                    play: 'TOCCA UN PETALO PER FARLO SBOCCIARE',

                    create: 'SCEGLI I CARATTERI DEL TUO FIORE',

                    grow: 'OSSERVA IL TUO FIORE CRESCERE',

                    garden: 'OGNI FIORE HA UNA STORIA'

                }[state.mode];

            };

        });


    // ==================================
    // CREATE
    // ==================================

    $('count').oninput = e => {

        $('countLabel').textContent = e.target.value;

    };


    $('applyBtn').onclick = () => {

        state.count = +$('count').value;

        state.growth = 1;
        state.bloom = 0.4;

        setTimeout(() => {
            state.bloom = 0;
        }, 500);

    };


    $('randomBtn').onclick = () => {

        state.petal =
            petalOptions[
                Math.floor(Math.random() * petalOptions.length)
            ];

        state.center =
            centerOptions[
                Math.floor(Math.random() * centerOptions.length)
            ];

        state.count = 5 + Math.floor(Math.random() * 10);

        $('count').value = state.count;

        $('countLabel').textContent = state.count;

        makeButtons(
            'petalSymbols',
            petalOptions,
            'petal'
        );

        makeButtons(
            'centerSymbols',
            centerOptions,
            'center'
        );

    };


    // ==================================
    // GROW
    // ==================================

    $('speed').oninput = e => {

        state.speed = +e.target.value;

        $('speedLabel').textContent = [
            'Molto lenta',
            'Lenta',
            'Media',
            'Vivace',
            'Rapida'
        ][state.speed - 1];

    };


    $('growToggle').onclick = () => {

        state.growing = !state.growing;

        if (state.growing && state.growth >= 1) {
            state.growth = 0;
        }

        $('growToggle').textContent =
            state.growing
                ? 'Ⅱ PAUSA'
                : '▶ AVVIA CRESCITA';

    };


    $('resetBtn').onclick = () => {

        state.growth = 0;
        state.growing = false;

        $('growToggle').textContent =
            '▶ AVVIA CRESCITA';

    };


    // ==================================
    // GARDEN - SALVATAGGIO
    // ==================================

    function loadSaved() {

        try {

            state.saved = JSON.parse(
                localStorage.getItem('typeflower-garden') || '[]'
            );

        } catch (e) {

            state.saved = [];

        }

        renderSaved();

    }


    function renderSaved() {

        const el = $('savedList');

        el.innerHTML = '';

        if (!state.saved.length) {

            el.textContent = 'Ancora nessun fiore salvato.';

            return;

        }

        state.saved.forEach((flower, i) => {

            const line = document.createElement('div');

            line.className = 'row';
            line.style.padding = '7px 0';

            const name = document.createElement('span');

            name.textContent =
                '✿ ' + flower.name +
                ' · ' + flower.petal + flower.center;

            const load = document.createElement('button');

            load.textContent = 'APRI';

            load.onclick = () => {

                state.petal = flower.petal;
                state.center = flower.center;
                state.count = flower.count;

                $('count').value = flower.count;

                $('countLabel').textContent = flower.count;

                makeButtons(
                    'petalSymbols',
                    petalOptions,
                    'petal'
                );

                makeButtons(
                    'centerSymbols',
                    centerOptions,
                    'center'
                );

                document.querySelector(
                    '[data-mode="create"]'
                ).click();

            };

            line.append(name, load);

            el.append(line);

        });

    }


    // SALVA

    $('saveBtn').onclick = () => {

        const name =
            $('flowerName').value.trim() || 'Senza nome';

        state.saved.unshift({

            name: name,
            petal: state.petal,
            center: state.center,
            count: state.count

        });

        localStorage.setItem(
            'typeflower-garden',
            JSON.stringify(state.saved)
        );

        renderSaved();

        $('flowerName').value = '';

    };


    // CANCELLA GIARDINO

    $('clearBtn').onclick = () => {

        if (confirm('Vuoi cancellare tutti i fiori salvati?')) {

            state.saved = [];

            localStorage.removeItem('typeflower-garden');

            renderSaved();

        }

    };


    // ==================================
    // AVVIO
    // ==================================

    loadSaved();

    resize();

})();
