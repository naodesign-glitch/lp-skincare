/**
 * Vellura Botanics LP JavaScript
 * 
 * 設計思想: 
 * - IIFE（即時関数）によるカプセル化でグローバル変数の汚染を完全防止。
 * - requestAnimationFrame を活用した高パフォーマンスなパララックス制御。
 * - 追従フローティングCTAの表示閾値制御。
 * - 構造化・拡張性を意識したイベントトラッキングフック。
 */
(() => {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        initScrollProgress();
        initHeroAnimations();
        initScrollReveal();
        initParallaxEffect();
        initMouseGlowEffect();
        initFaqAccordion();
        initFloatingCta();
        initSmoothScroll();
        initTrackingEvents();
        initImageErrorHandling();
    });

    /**
     * 1. ページスクロール進捗インジケーター（最上部バー）
     */
    const initScrollProgress = () => {
        const scrollProgress = document.getElementById('scroll-progress');
        if (!scrollProgress) return;

        const updateProgress = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const percentage = (scrollTop / scrollHeight) * 100;
            scrollProgress.style.width = `${percentage}%`;
        };

        window.addEventListener('scroll', updateProgress, { passive: true });
    };

    /**
     * 2. ファーストビュー(Hero)の時間差（Stagger）アクティブ化フェードイン
     */
    const initHeroAnimations = () => {
        const heroElements = document.querySelectorAll('.hero-section .fade-in-up');
        
        heroElements.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add('is-active');
            }, 180 * index);
        });
    };

    /**
     * 3. スクロール連動表示（Intersection Observer API）
     * - ピントが合う「フォーカスフェードイン」と連動
     */
    const initScrollReveal = () => {
        const revealSections = document.querySelectorAll('.scroll-reveal, .concerns-section');
        
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -12% 0px', // 画面の下部から12%入った瞬間にトリガー
            threshold: 0.1
        };

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    // 1度表示されたら無駄な監視を解除し、スクロール時のパフォーマンスを最適化
                    if (entry.target.classList.contains('scroll-reveal')) {
                        observer.unobserve(entry.target);
                    }
                }
            });
        }, observerOptions);

        revealSections.forEach(el => {
            revealObserver.observe(el);
        });
    };

    /**
     * 4. requestAnimationFrameを用いた高効率な視差（パララックス）効果
     */
    const initParallaxEffect = () => {
        const orbElements = document.querySelectorAll('.parallax-decor');
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

        // モバイル等のタッチデバイスではレンダリング負荷を下げるためパララックスを回避
        if (isTouchDevice || orbElements.length === 0) return;

        let ticking = false;

        const updateOrbs = () => {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;

            orbElements.forEach(el => {
                const speed = parseFloat(el.getAttribute('data-speed')) || -0.1;
                const yPos = scrollY * speed;
                // レンダリング負荷の少ない3D変形（translate3d）を使用
                el.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });

            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(updateOrbs);
                ticking = true;
            }
        }, { passive: true });
    };

    /**
     * 5. マウス座標追従型のゴールドGlowエフェクト
     */
    const initMouseGlowEffect = () => {
        const glowCards = document.querySelectorAll('.glow-card');

        glowCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                // カードの枠内に対する絶対マウス座標を計算
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                // CSSカスタムプロパティを更新
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    };

    /**
     * 6. FAQアコーディオン開閉制御（動的な実高計算）
     * - WAI-ARIAアクセシビリティ考慮
     */
    const initFaqAccordion = () => {
        const faqTriggers = document.querySelectorAll('.faq-trigger');

        faqTriggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const item = trigger.closest('.faq-item');
                const content = item.querySelector('.faq-content');
                const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

                // WAI-ARIAのステートを反転
                trigger.setAttribute('aria-expanded', !isExpanded);

                if (!isExpanded) {
                    item.classList.add('active');
                    // scrollHeightから要素の実高をミリ秒レベルで動的に取得
                    content.style.maxHeight = `${content.scrollHeight}px`;
                    content.style.opacity = '1';
                } else {
                    item.classList.remove('active');
                    content.style.maxHeight = '0px';
                    content.style.opacity = '0';
                }
            });
        });
    };

    /**
     * 7. 追従フローティングCTAの表示閾値制御
     * - スクロール量がファーストビュー（450px）を過ぎたら出現
     */
    const initFloatingCta = () => {
        const floatingCta = document.getElementById('floating-cta');
        if (!floatingCta) return;

        const handleScroll = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            if (scrollTop > 450) {
                floatingCta.classList.add('is-visible');
            } else {
                floatingCta.classList.remove('is-visible');
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
    };

    /**
     * 8. ヘッダー補正付きスムーススクロール
     */
    const initSmoothScroll = () => {
        const smoothLinks = document.querySelectorAll('a[href^="#"]');
        const header = document.querySelector('.site-header');

        smoothLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                if (targetId === '#' || !targetId.startsWith('#')) return;

                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    // 固定ヘッダーの高さ分、自動的に上部オフセットを引いて美しくスクロール
                    const headerOffset = header ? header.offsetHeight : 70;
                    const elementPosition = targetEl.getBoundingClientRect().top + window.pageYOffset;
                    const offsetPosition = elementPosition - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    };

    /**
     * 9. 運用・マーケティング用イベントトラッキングフック
     * - GTM, GA4, Meta Pixelなどへ購買イベントをスムーズに送信するための設計
     */
    const initTrackingEvents = () => {
        const ctaButtons = document.querySelectorAll('.gtm-cta-click');
        
        ctaButtons.forEach(button => {
            button.addEventListener('click', () => {
                const btnId = button.id || 'floating-cta';
                
                // データレイヤーへプッシュ（計測タグ自動連携用）
                if (window.dataLayer) {
                    window.dataLayer.push({
                        'event': 'cta_click',
                        'button_location': btnId,
                        'product_name': 'Vellura Botanics'
                    });
                }
                
                // コンソール（開発・デバッグ用）
                console.log(`[Marketing Track] CTA Clicked: Location -> ${btnId}`);
            });
        });
    };

    /**
     * 10. 画像読み込みエラー時のフォールバック処理
     * - ローカルに画像アセット（images/）がまだ配置されていない環境でも
     * - 自動的にクラスを付与し、高精度なモックアッププレースホルダーを描画
     */
    const initImageErrorHandling = () => {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // 画像ロードエラーを検知したらクラス付与（CSS側でプレースホルダーを適用）
            img.addEventListener('error', () => {
                img.classList.add('is-error');
            });
            
            // 初回チェック時にすでに破損している場合のフォールバック
            if (img.complete && img.naturalWidth === 0) {
                img.classList.add('is-error');
            }
        });
    };

})();