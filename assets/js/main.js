// サービスカード情報（裏面画像・テキストも追加）
const serviceItems = [

    {
        title: 'ホームページ',
        image: 'assets/img/front/mainVisual.png',
        alt: 'ホームページ制作のイメージ',
        desc: '想いを大切に、ハートに届くホームページ制作。',
        backImage: 'assets/img/front/services/robots.png', // 裏面画像（仮）
        link: 'LP/homepage.html',
        backText: '詳しく見る'
    },
    {
        title: '名刺・ショップカード',
        image: 'assets/img/front/services/shop_card.png',
        alt: '名刺・ショップカードのイメージ',
        desc: '手に取った瞬間に印象に残り、あなたらしさが伝わる一枚で、心に残る出会いを。',
        backImage: 'assets/img/front/services/robots.png', // 裏面画像（仮）
        link: 'LP/businessCard.html',
        backText: '詳しく見る'
    },
    {
        title: 'SNS・バナー画像',
        image: 'assets/img/front/services/bunner.jpg',
        alt: 'SNS・バナー画像のイメージ',
        desc: '見るだけで、わくわくするSNS画像やバナーを制作。',
        backImage: 'assets/img/front/services/robots.png', // 裏面画像（仮）
        link: 'LP/sns.html',
        backText: '詳しく見る'
    }
];

const worksItems = [
    {
        title: 'セラピースペース 碧の子守唄 様',
        text: 'いただいたテーマは碧と三日月。サロンオーナーの在田 静様が手掛ける波動調整サロン。',
        image: 'assets/img/front/works/aono_komoriuta.png',
        alt: 'セラピースペース碧の子守唄',
        junre: 'ホームページ制作',
        link: 'https://ari-ao.jp/'
    },
    {
        title: 'Ｒｏｋｏ☆ 様',
        text: '今を満たす音律と言霊のカラーカードリーディングセッション。',
        image: 'assets/img/front/works/roko.png',
        alt: 'ビジネスカード デザイン',
        junre: 'ビジネスカード',
        link: 'https://rokoroko.amebaownd.com'
    },
    {
        title: '宇宙クリエイタータウン 様',
        text: '悦びの表現者たちが所属するクリエイター紹介サイト。',
        image: 'assets/img/front//works/creator_town.png',
        alt: '宇宙クリエイタータウン',
        junre: 'ホームページ制作',
        link: 'https://www.bodycare-artist.space/'
    },
    {
        title: 'SNS画像',
        text: '大切な一瞬を写真に残してくれるフォトグラファー向けのSNSバナー。',
        image: 'assets/img/front/works/soranone.png',
        alt: 'SNS画像',
        junre: 'SNS',
        link: '#'
    }
];

let serviceFlipTimer = null;

function shuffleItems(items) {
    const shuffled = items.slice();

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        const temp = shuffled[index];
        shuffled[index] = shuffled[swapIndex];
        shuffled[swapIndex] = temp;
    }

    return shuffled;
}

function executeEmbeddedScripts(container) {
    const scripts = Array.from(container.querySelectorAll('script'));

    scripts.forEach(function (script) {
        const executableScript = document.createElement('script');

        Array.from(script.attributes).forEach(function (attribute) {
            executableScript.setAttribute(attribute.name, attribute.value);
        });

        executableScript.textContent = script.textContent;
        script.parentNode.replaceChild(executableScript, script);
    });
}

async function loadPart(id, file) {
    const response = await fetch(file);
    const html = await response.text();

    const target = document.getElementById(id);

    target.innerHTML = html;
    executeEmbeddedScripts(target);

    // mainVisual 読み込み後に実行
    if (id === 'mainVisual') {
        initMainVisual();
    }

    if (id === 'services') {
        renderServiceItems();
    }

    if (id === 'works') {
        renderWorksItems();
    }
}

function renderServiceItems() {
    const serviceList = document.querySelector('[data-service-list]');

    if (!serviceList) {
        return;
    }

    serviceList.innerHTML = serviceItems.map(function (serviceItem) {
        return `
            <a class="serviceIntroCard__linkWrap" href="${serviceItem.link}" target="_blank" rel="noopener">
                <article class="serviceIntroCard">
                    <h3 class="serviceIntroCard__title">${serviceItem.title}</h3>
                    <div class="serviceIntroCard__blob">
                        <div class="serviceIntroCard__media">
                            <div class="media-front">
                                <img src="${serviceItem.image}" alt="${serviceItem.alt}">
                            </div>
                            <div class="media-back">
                                <img src="${serviceItem.backImage}" alt="${serviceItem.alt} 詳細">
                                <span class="media-back__text">${serviceItem.backText}</span>
                            </div>
                        </div>
                    </div>
                    <p class="serviceIntroCard__desc">${serviceItem.desc}</p>
                </article>
            </a>
        `;
    }).join('');

    if (serviceFlipTimer) {
        clearInterval(serviceFlipTimer);
    }

    // 常に1枚だけを裏返し、前のカードは少し遅れて戻す
    setTimeout(() => {
        const mediaEls = Array.from(document.querySelectorAll('.serviceIntroCard__media'));
        let currentIdx = -1;

        const switchCard = () => {
            if (!mediaEls.length) {
                return;
            }

            let nextIdx;
            do {
                nextIdx = Math.floor(Math.random() * mediaEls.length);
            } while (mediaEls.length > 1 && nextIdx === currentIdx);

            const previousEl = currentIdx >= 0 ? mediaEls[currentIdx] : null;
            const nextEl = mediaEls[nextIdx];

            nextEl.classList.add('is-flipped');

            if (previousEl) {
                setTimeout(() => {
                    previousEl.classList.remove('is-flipped');
                }, 150);
            }

            currentIdx = nextIdx;
        };

        switchCard();
        serviceFlipTimer = setInterval(switchCard, 7800);
    }, 800);
}

function renderWorksItems() {
    const worksList = document.querySelector('[data-works-list]');

    if (!worksList) {
        return;
    }

    const displayWorksItems = shuffleItems(worksItems);

    worksList.innerHTML = displayWorksItems.map(function (worksItem) {
        const hasWorksLink = Boolean(worksItem.link) && worksItem.link !== '#';
        const cardLinkAttributes = hasWorksLink
            ? `href="${worksItem.link}" target="_blank" rel="noopener"`
            : 'aria-disabled="true" tabindex="-1"';

        return `
            <article class="worksItem">
                <a class="worksCard${hasWorksLink ? '' : ' is-disabled'}" ${cardLinkAttributes}>
                    <div class="worksCard__media" aria-hidden="true">
                        <img src="${worksItem.image}" alt="${worksItem.alt}">
                    </div>
                    <div class="worksCard__body">
                        ${worksItem.junre ? `<span class="worksCard__type" data-junre="${worksItem.junre}">${worksItem.junre}</span>` : ''}
                        <h3 class="worksCard__title">${worksItem.title}</h3>
                        <p class="worksCard__text">${worksItem.text}</p>
                    </div>
                </a>
            </article>
        `;
    }).join('');

    if (typeof window.initWorksAutoSlider === 'function') {
        window.initWorksAutoSlider();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    loadPart('mainVisual', 'frontParts/mainVisual.html');
    loadPart('services', 'frontParts/service.html');
    loadPart('greeting', 'frontParts/greeting.html');
    loadPart('difference', 'frontParts/difference.html');
    loadPart('works', 'frontParts/works.html');
    loadPart('flow', 'frontParts/flow.html');
    loadPart('contact', 'frontParts/contact.html');
    loadPart('footer', 'frontParts/footer.html');s
});
// loadPart('flow', 'frontParts/flow.html');
// loadPart('footer', 'frontParts/footer.html');