// eBebek Product Carousel
(function() {
    var API_URL = 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json';
    var slideIdx = 0;
    var products = [];
    var CACHE_TIME = 3600000; // 1 hour
    
    function init() {
        // check domain first
        var host = window.location.hostname;
        if (host !== 'www.e-bebek.com' && host !== 'e-bebek.com') {
            console.log('Wrong page!');
            return;
        }
        
        // check if homepage
        var path = window.location.pathname;
        if (path !== '/' && path !== '/index.html' && path !== '') {
            console.log('wrong page');
            return;
        }
        
        // cleanup existing carousel if any
        var old = document.querySelector('.ebebek-carousel-container');
        if (old) old.remove();
        
        var oldStyle = document.querySelector('style[data-ebebek-carousel]');
        if (oldStyle) oldStyle.remove();
        
        addStyles();
        createHTML();
        setupEvents();
        loadProducts();
    }
    
    function addStyles() {
        var css = document.createElement('style');
        css.setAttribute('data-ebebek-carousel', 'true');
        css.textContent = `
            .ebebek-carousel-container {
                max-width: min(1200px, 95vw);
                width: 100%;
                margin: 0 auto;
                padding: clamp(15px, 3vw, 30px) clamp(10px, 2vw, 20px);
                font-family: Arial, Helvetica, sans-serif;
                background: white;
                border-top: 1px solid #f0f0f0;
                border-bottom: 1px solid #f0f0f0;
            }
            
            .carousel-header { margin-bottom: clamp(15px, 3vw, 30px); }
            
            .carousel-title {
                font-size: clamp(18px, 4vw, 28px);
                font-weight: 700;
                color: #2c3e50;
                margin: 0;
            }
            
            .carousel-wrapper-with-nav {
                position: relative;
                padding: 0 clamp(35px, 5vw, 60px);
            }
            
            .carousel-nav {
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                width: 100%;
                left: 0;
                right: 0;
                display: flex;
                justify-content: space-between;
                pointer-events: none;
                z-index: 10;
            }
            
            .carousel-nav button { pointer-events: auto; }
            
            .nav-btn {
                width: clamp(32px, 4vw, 45px);
                height: clamp(32px, 4vw, 45px);
                border: 2px solid #ddd;
                background: white;
                border-radius: 50%;
                cursor: pointer;
                transition: all 0.3s;
                color: #666;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                flex-shrink: 0;
            }
            
            .nav-btn svg {
                width: clamp(16px, 2.5vw, 24px);
                height: clamp(16px, 2.5vw, 24px);
            }
            
            .nav-btn:hover:not(:disabled) {
                background: #3498db;
                border-color: #3498db;
                color: white;
                transform: scale(1.1);
            }
            
            .nav-btn:disabled {
                opacity: 0.3;
                cursor: not-allowed;
                background: #f5f5f5;
            }
            
            .carousel-wrap {
                overflow: hidden;
                border-radius: clamp(8px, 1.2vw, 12px);
            }
            
            .carousel-track {
                display: flex;
                transition: transform 0.5s ease;
                gap: clamp(10px, 2vw, 20px);
            }
            
            .prod-card {
                flex: 0 0 calc(25% - 15px);
                background: white;
                border-radius: clamp(6px, 1vw, 8px);
                box-shadow: 0 2px 12px rgba(0,0,0,0.08);
                overflow: hidden;
                transition: all 0.3s;
                cursor: pointer;
                border: 1px solid #f5f5f5;
            }
            
            .prod-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            }
            
            .prod-img {
                width: 100%;
                height: clamp(140px, 20vw, 200px);
                object-fit: cover;
                background: #f8f9fa;
            }
            
            .prod-info { padding: clamp(12px, 1.5vw, 16px); }
            
            .prod-title {
                font-size: clamp(12px, 1.4vw, 14px);
                font-weight: 500;
                color: #333;
                margin: 0 0 clamp(6px, 1vw, 8px);
                line-height: 1.4;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
                min-height: clamp(32px, 4vw, 38px);
            }
            
            .price-container {
                display: flex;
                align-items: center;
                gap: clamp(6px, 1vw, 8px);
                margin-bottom: clamp(10px, 1.2vw, 12px);
                flex-wrap: wrap;
            }
            
            .current-price {
                font-size: clamp(14px, 1.6vw, 16px);
                font-weight: 600;
                color: #e74c3c;
            }
            
            .original-price {
                font-size: clamp(12px, 1.4vw, 14px);
                color: #999;
                text-decoration: line-through;
            }
            
            .discount-label {
                background: #e74c3c;
                color: white;
                font-size: clamp(10px, 1.2vw, 12px);
                font-weight: 600;
                padding: clamp(2px, 0.3vw, 3px) clamp(4px, 0.6vw, 6px);
                border-radius: 4px;
            }
            
            .prod-actions {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .add-cart-btn {
                background: #3498db;
                color: white;
                border: none;
                padding: clamp(6px, 1vw, 8px) clamp(12px, 1.5vw, 16px);
                border-radius: clamp(4px, 0.6vw, 6px);
                font-size: clamp(12px, 1.4vw, 14px);
                cursor: pointer;
                transition: background 0.3s;
                flex: 1;
                margin-right: clamp(6px, 1vw, 8px);
            }
            
            .add-cart-btn:hover { background: #2980b9; }
            
            .fav-btn {
                background: none;
                border: none;
                cursor: pointer;
                padding: clamp(6px, 1vw, 8px);
                border-radius: 50%;
                transition: all 0.3s;
            }
            
            .fav-btn:hover { background: rgba(255, 107, 53, 0.1); }
            
            .heart-svg {
                width: clamp(16px, 2vw, 20px);
                height: clamp(16px, 2vw, 20px);
                transition: all 0.3s;
            }
            
            .heart-svg.is-favorite { fill: #ff6b35; }
            
            .carousel-dots {
                display: flex;
                justify-content: center;
                gap: clamp(6px, 1vw, 8px);
                margin-top: clamp(15px, 2vw, 20px);
            }
            
            .dot {
                width: clamp(6px, 1vw, 8px);
                height: clamp(6px, 1vw, 8px);
                border-radius: 50%;
                background: #ddd;
                cursor: pointer;
                transition: all 0.3s;
            }
            
            .dot.active {
                background: #3498db;
                width: clamp(18px, 3vw, 24px);
                border-radius: 4px;
            }
            
            @media (max-width: 1024px) {
                .prod-card { flex: 0 0 calc(33.333% - 14px); }
            }
            
            @media (max-width: 768px) {
                .prod-card { flex: 0 0 calc(50% - 10px); }
            }
            
            @media (max-width: 480px) {
                .prod-card { flex: 0 0 100%; }
            }
        `;
        document.head.appendChild(css);
    }
    
    function createHTML() {
        var container = document.createElement('div');
        container.className = 'ebebek-carousel-container';
        
        // header
        var header = document.createElement('div');
        header.className = 'carousel-header';
        var title = document.createElement('h2');
        title.className = 'carousel-title';
        title.textContent = 'Beğenebileceğinizi düşündüklerimiz';
        header.appendChild(title);
        
        // wrapper
        var wrapper = document.createElement('div');
        wrapper.className = 'carousel-wrapper-with-nav';
        
        // navigation buttons
        var nav = document.createElement('div');
        nav.className = 'carousel-nav';
        
        var prev = document.createElement('button');
        prev.className = 'nav-btn prev-btn';
        prev.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2"/></svg>';
        prev.type = 'button';
        
        var next = document.createElement('button');
        next.className = 'nav-btn next-btn';
        next.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2"/></svg>';
        next.type = 'button';
        
        nav.appendChild(prev);
        nav.appendChild(next);
        
        // track
        var wrap = document.createElement('div');
        wrap.className = 'carousel-wrap';
        var track = document.createElement('div');
        track.className = 'carousel-track';
        track.id = 'carousel-track';
        wrap.appendChild(track);
        
        wrapper.appendChild(wrap);
        wrapper.appendChild(nav);
        
        // dots
        var dots = document.createElement('div');
        dots.className = 'carousel-dots';
        dots.id = 'carousel-dots';
        
        container.appendChild(header);
        container.appendChild(wrapper);
        container.appendChild(dots);
        
        // insert into page
        var hero = document.querySelector('eb-hero-banner') || 
                   document.querySelector('[class*="hero"]') ||
                   document.querySelector('[class*="banner"]');
        
        if (hero && hero.nextSibling) {
            hero.parentNode.insertBefore(container, hero.nextSibling);
        } else {
            var main = document.querySelector('main') || document.body;
            if (main.firstChild) {
                main.insertBefore(container, main.firstChild);
            } else {
                main.appendChild(container);
            }
        }
    }
    
    function setupEvents() {
        var prev = document.querySelector('.prev-btn');
        var next = document.querySelector('.next-btn');
        
        if (prev) {
            prev.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                goPrev();
            };
        }
        
        if (next) {
            next.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                goNext();
            };
        }
        
        // delegate click events
        document.addEventListener('click', function(e) {
            var t = e.target;
            
            if (t.closest('.dot')) {
                var idx = parseInt(t.dataset.slideIndex);
                goToSlide(idx);
            } else if (t.closest('.fav-btn')) {
                e.stopPropagation();
                var card = t.closest('.prod-card');
                var id = card.getAttribute('data-product-id');
                toggleFav(id);
            } else if (t.closest('.prod-card') && !t.closest('.add-cart-btn')) {
                var card = t.closest('.prod-card');
                var url = card.getAttribute('data-product-url');
                if (url) window.open(url, '_blank');
            }
        });
        
        // touch support
        var startX = 0;
        var track = document.getElementById('carousel-track');
        
        track.addEventListener('touchstart', function(e) {
            startX = e.touches[0].clientX;
        });
        
        track.addEventListener('touchend', function(e) {
            var endX = e.changedTouches[0].clientX;
            var diff = startX - endX;
            
            if (Math.abs(diff) > 50) {
                diff > 0 ? goNext() : goPrev();
            }
        });
    }
    
    function loadProducts() {
        var cached = getCache('ebebek_products');
        var cacheTime = getCache('ebebek_cache_time');
        
        // check if cache is valid
        if (cached && cached.length > 0 && cacheTime) {
            var now = new Date().getTime();
            if ((now - cacheTime) < CACHE_TIME) {
                console.log('Ürünler cache\'den yüklendi (' + cached.length + ' ürün)');
                products = cached;
                renderProducts();
                updateFavs();
                return;
            }
        }
        
        // fetch from API
        fetch(API_URL)
            .then(function(res) { return res.json(); })
            .then(function(data) {
                products = data || [];
                setCache('ebebek_products', products);
                setCache('ebebek_cache_time', new Date().getTime());
                console.log('Ürünler API\'den yüklendi (' + products.length + ' ürün)');
                renderProducts();
                updateFavs();
            })
            .catch(function(err) {
                console.log('Ürünler yüklenirken hata:', err);
                // fallback to old cache if available
                if (cached && cached.length > 0) {
                    products = cached;
                    renderProducts();
                    updateFavs();
                }
            });
    }
    
    function renderProducts() {
        var track = document.getElementById('carousel-track');
        var dotsEl = document.getElementById('carousel-dots');
        
        track.innerHTML = '';
        dotsEl.innerHTML = '';
        
        // create cards
        for (var i = 0; i < products.length; i++) {
            var card = makeCard(products[i]);
            track.appendChild(card);
        }
        
        // create dots
        var visCount = getVisibleCount();
        var slideCount = Math.ceil(products.length / visCount);
        for (var j = 0; j < slideCount; j++) {
            var dot = document.createElement('div');
            dot.className = j === 0 ? 'dot active' : 'dot';
            dot.dataset.slideIndex = j;
            dotsEl.appendChild(dot);
        }
        
        slideIdx = 0;
        updatePos();
    }
    
    function makeCard(prod) {
        var price = prod.price;
        var oldPrice = prod.original_price;
        var hasDiscount = false;
        var discountPct = 0;
        
        // calculate discount
        if (oldPrice && price) {
            if (oldPrice === price) {
                oldPrice = null;
            } else if (oldPrice > price) {
                hasDiscount = true;
                discountPct = Math.round(((oldPrice - price) / oldPrice) * 100);
            } else {
                oldPrice = null;
            }
        }
        
        var card = document.createElement('div');
        card.className = 'prod-card';
        card.dataset.productId = prod.id;
        card.dataset.productUrl = prod.url;
        
        var img = document.createElement('img');
        img.src = prod.img;
        img.alt = prod.name;
        img.className = 'prod-img';
        
        var info = document.createElement('div');
        info.className = 'prod-info';
        
        var h3 = document.createElement('h3');
        h3.className = 'prod-title';
        h3.textContent = prod.name;
        
        var priceBox = document.createElement('div');
        priceBox.className = 'price-container';
        
        var currPrice = document.createElement('span');
        currPrice.className = 'current-price';
        currPrice.textContent = price + '₺';
        priceBox.appendChild(currPrice);
        
        if (hasDiscount && oldPrice) {
            var origPrice = document.createElement('span');
            origPrice.className = 'original-price';
            origPrice.textContent = oldPrice + '₺';
            priceBox.appendChild(origPrice);
            
            var badge = document.createElement('span');
            badge.className = 'discount-label';
            badge.textContent = '%' + discountPct;
            priceBox.appendChild(badge);
        }
        
        var actions = document.createElement('div');
        actions.className = 'prod-actions';
        
        var btn = document.createElement('button');
        btn.className = 'add-cart-btn';
        btn.textContent = 'Sepete Ekle';
        
        var fav = document.createElement('button');
        fav.className = 'fav-btn';
        fav.innerHTML = '<svg class="heart-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
        
        actions.appendChild(btn);
        actions.appendChild(fav);
        
        info.appendChild(h3);
        info.appendChild(priceBox);
        info.appendChild(actions);
        
        card.appendChild(img);
        card.appendChild(info);
        
        return card;
    }
    
    function getVisibleCount() {
        var w = window.innerWidth;
        if (w <= 480) return 1;
        if (w <= 768) return 2;
        if (w <= 1024) return 3;
        return 4;
    }
    
    function updatePos() {
        var track = document.getElementById('carousel-track');
        var dots = document.querySelectorAll('.dot');
        var cards = track.querySelectorAll('.prod-card');
        
        if (cards.length > 0) {
            var w = cards[0].offsetWidth;
            var gap = window.innerWidth <= 480 ? 15 : 20;
            var visCount = getVisibleCount();
            var offset = -(slideIdx * (w + gap) * visCount);
            track.style.transform = 'translateX(' + offset + 'px)';
        }
        
        // update dots
        for (var i = 0; i < dots.length; i++) {
            dots[i].classList.toggle('active', i === slideIdx);
        }
        
        // update buttons
        var prev = document.querySelector('.prev-btn');
        var next = document.querySelector('.next-btn');
        
        if (prev) prev.disabled = slideIdx === 0;
        if (next) {
            var maxSlides = Math.ceil(products.length / getVisibleCount());
            next.disabled = slideIdx >= maxSlides - 1;
        }
    }
    
    function goNext() {
        var visCount = getVisibleCount();
        var max = Math.ceil(products.length / visCount);
        if (slideIdx < max - 1) {
            slideIdx++;
            updatePos();
        }
    }
    
    function goPrev() {
        if (slideIdx > 0) {
            slideIdx--;
            updatePos();
        }
    }
    
    function goToSlide(idx) {
        slideIdx = idx;
        updatePos();
    }
    
    function toggleFav(id) {
        var favs = getCache('ebebek_favs') || [];
        var isFav = false;
        var newFavs = [];
        
        for (var i = 0; i < favs.length; i++) {
            if (String(favs[i]) === String(id)) {
                isFav = true;
            } else {
                newFavs.push(favs[i]);
            }
        }
        
        if (!isFav) newFavs.push(id);
        
        setCache('ebebek_favs', newFavs);
        updateFavs();
    }
    
    function updateFavs() {
        var favs = getCache('ebebek_favs') || [];
        var hearts = document.querySelectorAll('.heart-svg');
        
        for (var i = 0; i < hearts.length; i++) {
            var heart = hearts[i];
            var card = heart.closest('.prod-card');
            var id = card.dataset.productId;
            
            var isFav = false;
            for (var j = 0; j < favs.length; j++) {
                if (String(favs[j]) === String(id)) {
                    isFav = true;
                    break;
                }
            }
            
            if (isFav) {
                heart.classList.add('is-favorite');
                heart.style.fill = '#ff6b35';
            } else {
                heart.classList.remove('is-favorite');
                heart.style.fill = 'none';
            }
        }
    }
    
    function setCache(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch (e) {
            console.log('LocalStorage kayıt hatası:', e);
        }
    }
    
    function getCache(key) {
        try {
            var data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.log('LocalStorage okuma hatası:', e);
            return null;
        }
    }
    
    // handle resize
    var timer;
    window.addEventListener('resize', function() {
        clearTimeout(timer);
        timer = setTimeout(function() {
            slideIdx = 0;
            renderProducts();
        }, 250);
    });
    
    // start
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();