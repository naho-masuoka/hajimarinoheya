function initWorksAutoSlider() {
    const worksSlider = document.querySelector('.worksSlider');
    const worksGrid = document.querySelector('.worksGrid');
    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const existingController = worksSlider && worksSlider.__worksAutoSliderController;

    if (!worksSlider || !worksGrid || reduceMotionQuery.matches) {
        return;
    }

    if (existingController) {
        existingController.refresh();
        existingController.resume();
        return;
    }

    if (worksGrid.classList.contains('is-auto-sliding')) {
        return;
    }

    const touchCapable = window.matchMedia('(hover: none), (pointer: coarse)').matches;

    const originalItems = Array.from(worksGrid.querySelectorAll('.worksItem'));
    if (originalItems.length <= 1) {
        return;
    }

    worksGrid.classList.add('is-auto-sliding');

    originalItems.forEach(function (item) {
        const clone = item.cloneNode(true);
        clone.classList.add('is-clone');
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach(function (link) {
            link.setAttribute('tabindex', '-1');
            link.setAttribute('aria-hidden', 'true');
        });
        clone.querySelectorAll('img').forEach(function (image) {
            image.setAttribute('alt', '');
            image.setAttribute('aria-hidden', 'true');
        });
        worksGrid.appendChild(clone);
    });

    let animationFrameId = 0;
    let lastTimestamp = 0;
    let offset = 0;
    let loopWidth = 0;
    const pixelsPerSecond = 22;
    const dragThreshold = 8;
    let isHoverPaused = false;
    let isFocusPaused = false;
    let isManualPaused = false;
    let isDragging = false;
    let activePointerId = null;
    let pointerStartX = 0;
    let dragStartOffset = 0;
    let startedOnLink = false;
    let preventClickAfterDrag = false;

    function normalizeOffset() {
        if (!loopWidth) {
            return;
        }

        offset %= loopWidth;
        if (offset < 0) {
            offset += loopWidth;
        }
    }

    function renderOffset() {
        worksGrid.style.transform = 'translate3d(' + (-offset) + 'px, 0, 0)';
    }

    function syncPausedState() {
        const shouldPause = isHoverPaused || isFocusPaused || isManualPaused || isDragging;
        worksSlider.classList.toggle('is-paused', shouldPause);
        worksSlider.classList.toggle('is-dragging', isDragging);
        return shouldPause;
    }

    function measureLoopWidth() {
        const gap = parseFloat(window.getComputedStyle(worksGrid).gap || '0');
        const lastOriginalItem = originalItems[originalItems.length - 1];
        loopWidth = (lastOriginalItem.offsetLeft + lastOriginalItem.offsetWidth - originalItems[0].offsetLeft) + gap;
        normalizeOffset();
    }

    function step(timestamp) {
        if (!lastTimestamp) {
            lastTimestamp = timestamp;
        }

        const elapsed = timestamp - lastTimestamp;
        lastTimestamp = timestamp;

        if (!syncPausedState()) {
            offset += (pixelsPerSecond * elapsed) / 1000;
            normalizeOffset();
            renderOffset();
        }

        animationFrameId = window.requestAnimationFrame(step);
    }

    function startAnimation() {
        if (animationFrameId || reduceMotionQuery.matches) {
            return;
        }

        lastTimestamp = 0;
        animationFrameId = window.requestAnimationFrame(step);
    }

    function stopAnimation() {
        if (!animationFrameId) {
            return;
        }

        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
        lastTimestamp = 0;
    }

    function resetInteractionState() {
        isHoverPaused = false;
        isFocusPaused = false;
        isDragging = false;
        startedOnLink = false;
        preventClickAfterDrag = false;

        if (activePointerId !== null && worksSlider.hasPointerCapture(activePointerId)) {
            worksSlider.releasePointerCapture(activePointerId);
        }

        activePointerId = null;
        syncPausedState();
    }

    function handlePointerEnd(pointerId, shouldKeepClickSuppressed) {
        if (activePointerId !== pointerId) {
            return;
        }

        if (shouldKeepClickSuppressed) {
            preventClickAfterDrag = true;
        }

        if (worksSlider.hasPointerCapture(activePointerId)) {
            worksSlider.releasePointerCapture(activePointerId);
        }

        activePointerId = null;
        startedOnLink = false;
        isDragging = false;
        syncPausedState();
    }

    function toggleSliderPause() {
        isManualPaused = !isManualPaused;
        syncPausedState();
    }

    function refreshSlider() {
        measureLoopWidth();
        renderOffset();
    }

    function resumeSlider() {
        resetInteractionState();
        refreshSlider();
        stopAnimation();
        startAnimation();
    }

    refreshSlider();

    worksSlider.addEventListener('mouseenter', function () {
        isHoverPaused = true;
        syncPausedState();
    });
    worksSlider.addEventListener('mouseleave', function () {
        isHoverPaused = false;
        syncPausedState();
    });
    worksSlider.addEventListener('focusin', function () {
        isFocusPaused = true;
        syncPausedState();
    });
    worksSlider.addEventListener('focusout', function () {
        isFocusPaused = false;
        syncPausedState();
    });
    worksSlider.addEventListener('pointerdown', function (event) {
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        if (event.target.closest('a')) {
            activePointerId = null;
            startedOnLink = true;
            preventClickAfterDrag = false;
            return;
        }

        activePointerId = event.pointerId;
        pointerStartX = event.clientX;
        dragStartOffset = offset;
        startedOnLink = false;
        preventClickAfterDrag = false;
        worksSlider.setPointerCapture(event.pointerId);
    });
    worksSlider.addEventListener('pointermove', function (event) {
        if (activePointerId !== event.pointerId) {
            return;
        }

        const deltaX = event.clientX - pointerStartX;

        if (!isDragging && Math.abs(deltaX) > dragThreshold) {
            isDragging = true;
            syncPausedState();
        }

        if (!isDragging) {
            return;
        }

        offset = dragStartOffset - deltaX;
        normalizeOffset();
        renderOffset();
    });
    worksSlider.addEventListener('pointerup', function (event) {
        handlePointerEnd(event.pointerId, isDragging);
    });
    worksSlider.addEventListener('pointercancel', function (event) {
        handlePointerEnd(event.pointerId, false);
    });
    worksSlider.addEventListener('dragstart', function (event) {
        event.preventDefault();
    });
    worksSlider.addEventListener('click', function (event) {
        if (preventClickAfterDrag) {
            event.preventDefault();
            event.stopPropagation();
            preventClickAfterDrag = false;
            return;
        }

        if (event.target.closest('a')) {
            return;
        }

        if (!touchCapable) {
            return;
        }

        toggleSliderPause();
    });

    window.addEventListener('resize', function () {
        refreshSlider();
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            resetInteractionState();
            stopAnimation();
            return;
        }

        resumeSlider();
    });

    window.addEventListener('pagehide', function () {
        resetInteractionState();
        stopAnimation();
    });

    window.addEventListener('pageshow', function () {
        resumeSlider();
    });

    startAnimation();

    reduceMotionQuery.addEventListener('change', function (event) {
        if (event.matches) {
            stopAnimation();
            return;
        }

        resumeSlider();
    });

    worksSlider.__worksAutoSliderController = {
        refresh: refreshSlider,
        resume: resumeSlider
    };
}

window.initWorksAutoSlider = initWorksAutoSlider;

// メインビジュアルの花火アニメーション初期化関数
function initMainVisual() {

    // canvas要素を取得（idがparticleCanvasの要素）
    const canvas = document.getElementById('particleCanvas');

    // canvasが存在しない場合は警告を出して処理を中断
    if (!canvas) {
        console.warn('particleCanvasが見つかりません');
        return;
    }

    // 花火アニメーション用の2D描画コンテキストを取得
    const ctx = canvas.getContext('2d');

    // サイト内の自動スライダー初期化（別関数）
    initWorksAutoSlider();

    // ローディング終了時にcanvasサイズを再調整する関数
    function handleLoadingEnd() {
        setTimeout(function () {
            resize(); // canvasサイズ調整
        }, 100);
    }
    // .loadingクラスが消えたらhandleLoadingEndを呼ぶ監視処理
    const observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (m) {
            if (m.type === 'attributes' && m.target.classList.contains('hidden')) {
                handleLoadingEnd();
            }
        });
    });
    // .contents要素を監視対象に設定
    const contents = document.querySelector('.contents');
    if (contents) {
        observer.observe(contents, {
            attributes: true
        });
    }

    // 花火の色パレット（ロケットやパーティクル用）
    const fireworkPalette = [
        {
            hue: 44,
            sat: 100,
            light: 60
        }, // リッチゴールド
        {
            hue: 48,
            sat: 96,
            light: 68
        }, // シャンパンゴールド
        {
            hue: 40,
        sat: 100,
        light: 56
    }, // amber gold
    {
        hue: 52,
        sat: 92,
        light: 72
    }, // pale gold
    {
        hue: 36,
        sat: 100,
        light: 54
    } // deep gold
    ];

    let W = 0,
        H = 0;
    let rockets = [];
    let particles = [];
    let gravity = 0.06;
    const wind = 0.00;
    let maxRockets = 6;
    let maxParticles = 900;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        W = Math.round(rect.width);
        H = Math.round(rect.height || Math.max(window.innerHeight * 0.25, 240));
        canvas.width = W * devicePixelRatio;
        canvas.height = H * devicePixelRatio;
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }

    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    function launchRocket() {
        if (rockets.length >= maxRockets) return;
        const x = random(W * 0.12, W * 0.88);
        const y = H + 10;
        const vx = random(-0.5, 0.5);
        // adapt speed and sizes on small screens for better visibility
        const isMobile = W < 640;
        // slower initial upward speed for gentler ascent
        const vy = isMobile ? random(-5.0, -6.5) : random(-6.0, -8.0);
        const size = (Math.random() * 1.2 + 0.8) * (isMobile ? 1.1 : 1); // overall scale
        // pick a palette entry for this rocket so explosion colors match
        const pal = fireworkPalette[Math.floor(Math.random() * fireworkPalette.length)];
        rockets.push({
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            size: size,
            age: 0,
            ttl: 90 + Math.random() * 50,
            hue: pal.hue,
            sat: pal.sat,
            light: pal.light
        });
    }

    function explode(rx, ry, size, basePalette) {
        const isMobile = W < 640;
        const count = Math.floor((20 + Math.random() * 60 * size) * (isMobile ? 0.9 : 1));
        // choose palette for particles; allow passing the rocket object (with hue/sat/light)
        const palette = (basePalette && basePalette.hue !== undefined) ? basePalette : fireworkPalette[Math.floor(Math.random() * fireworkPalette.length)];
        for (let i = 0; i < count; i++) {
            if (particles.length > maxParticles) break;
            const angle = Math.random() * Math.PI * 2;
            const speed = (Math.random() * 4 * size + 1.5 * size) * (isMobile ? 0.8 : 1);
            const vx = Math.cos(angle) * speed + (Math.random() - 0.5) * 0.6;
            const vy = Math.sin(angle) * speed + (Math.random() - 0.5) * 0.6;
            const life = Math.floor((60 + Math.random() * 60) * (isMobile ? 0.9 : 1.0));
            const minSize = isMobile ? 1.6 : 1;
            // increase particle size on desktop for more impact
            const sizeMultiplier = isMobile ? 2.1 : 3.1;
            // slightly vary lightness per particle for depth
            const pLight = Math.max(52, Math.min(92, palette.light + (Math.random() * 12 - 4)));
            particles.push({
                x: rx,
                y: ry,
                vx: vx,
                vy: vy,
                age: 0,
                life: life,
                hue: palette.hue,
                sat: palette.sat,
                light: pLight,
                alpha: 1,
                size: Math.max(minSize, size * sizeMultiplier * Math.random())
            });
        }
    }

    let lastLaunch = 0;

    function animate(ts) {
        ctx.clearRect(0, 0, W, H);

        // detect mobile rendering to slightly adjust lightness for small screens
        const isMobileRender = W < 640;

        // launch rockets periodically
        // on mobile, launch slightly less frequently but visible
        if (ts - lastLaunch > (W < 640 ? 600 + Math.random() * 400 : 450 + Math.random() * 400)) {
            launchRocket();
            lastLaunch = ts;
        }

        // update rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.x += r.vx;
            r.y += r.vy;
            r.vy += gravity * 0.25;
            r.vx += wind * 0.01;
            r.age++;
            // draw rocket as a brighter colored point for better contrast on white
            ctx.save();
            ctx.beginPath();
            ctx.fillStyle = `hsl(${r.hue}, 100%, ${isMobileRender ? 64 : 60}%)`;
            ctx.shadowColor = `hsla(${r.hue}, 100%, 70%, 0.95)`;
            ctx.shadowBlur = 10 * r.size;
            ctx.arc(r.x, r.y, 3.1 * r.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            // explode when vertical speed slows or lives out
            if (r.vy > -2.0 || r.age > r.ttl) {
                explode(r.x, r.y, r.size, r);
                rockets.splice(i, 1);
            }
        }

        // update particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += gravity;
            p.vx *= 0.995;
            p.vy *= 0.995;
            p.age++;
            p.alpha = Math.max(0, 1 - p.age / p.life);
            // draw particle with brighter, more saturated glow
            // グロー（光彩）を描画: まず大きめのぼかしで光を演出
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.62;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${p.hue}, 100%, 88%, 1)`;
            ctx.shadowColor = `hsla(${p.hue}, 100%, 92%, 1)`;
            ctx.shadowBlur = p.size * 6;
            ctx.fill();
            ctx.restore();

            // 本体（中心）
            ctx.beginPath();
            const light = p.light || 60;
            const sat = (p.sat !== undefined) ? p.sat : 95;
            ctx.fillStyle = `hsla(${p.hue},${sat}%,${light}%,${p.alpha})`;
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();

            // subtle outline for contrast on white
            ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.9, p.alpha * 0.55)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
            if (p.age >= p.life || p.y > H + 50) particles.splice(i, 1);
        }

        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', debounce(function () {
        resize();
    }, 200));

    function debounce(fn, wait) {
        let t;
        return function () {
            clearTimeout(t);
            t = setTimeout(fn, wait);
        }
    }
    resize();
    requestAnimationFrame(animate);
}