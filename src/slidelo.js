function Slidelo(selector, options = {}) {
    this.container = document.querySelector(selector);

    if (!this.container) {
        console.error(`Slidelo: Container "${selector}" not found!`);
        return;
    }

    this.opt = Object.assign(
        {
            items: 1,
            loop: false,
            speed: 300,
            nav: true,
            controls: true,
            controlsText: ["<", ">"],
            prevButton: null,
            nextButton: null,
            slideBy: 1,
            autoPlay: true,
            autoPlayTimeout: 3000,
            autoPlayHoverPause: true,
        },
        options,
    );
    this.originalSlides = Array.from(this.container.children);
    this.slides = this.originalSlides.slice(0);
    this.currentIndex = this.opt.loop ? this._getCloneCount() : 0;

    this._init();
    this._updatePosition();
}

Slidelo.prototype._init = function () {
    this.container.classList.add("slidelo-wrapper");

    this._createContent();
    this._createTrack();

    const showNav = this._getSlideCount() > this.opt.items;

    if (this.opt.controls && showNav) {
        this._createControls();
    }

    if (this.opt.nav && showNav) {
        this._createNav();
    }

    if (this.opt.autoPlay) {
        this._startAutoPlay();

        if (this.opt.autoPlayHoverPause) {
            this.content.onmouseenter = () => this._stopAutoPlay();

            this.content.onmouseleave = () => this._startAutoPlay();
        }
    }
};

Slidelo.prototype._startAutoPlay = function () {
    if (this.autoPlayTimer) return;

    const slideBy = this._getSlideBy();

    this.autoPlayTimer = setInterval(() => {
        this.moveSlide(slideBy);
    }, this.opt.autoPlayTimeout);
};

Slidelo.prototype._stopAutoPlay = function () {
    clearInterval(this.autoPlayTimer);
    this.autoPlayTimer = null;
};

Slidelo.prototype._createContent = function () {
    this.content = document.createElement("div");
    this.content.className = "slidedo-content";
    this.container.appendChild(this.content);
};

Slidelo.prototype._getCloneCount = function () {
    const slideCount = this._getSlideCount();

    if (slideCount <= this.opt.items) return 0;

    const slideBy = this._getSlideBy();
    const cloneCount = slideBy + this.opt.items;

    return cloneCount > slideCount ? slideCount : cloneCount;
};

Slidelo.prototype._createTrack = function () {
    this.track = document.createElement("div");
    this.track.classList.add("slidelo-track");

    const cloneCount = this._getCloneCount();

    if (this.opt.loop && cloneCount > 0) {
        const cloneHead = this.slides
            .slice(-cloneCount)
            .map((node) => node.cloneNode(true));

        const cloneTail = this.slides
            .slice(0, cloneCount)
            .map((node) => node.cloneNode(true));

        this.slides = cloneHead.concat(this.slides.concat(cloneTail));
    }

    this.slides.map((slide) => {
        slide.classList.add("slidelo-slide");
        slide.style.flexBasis = `calc(100% / ${this.opt.items})`;
        this.track.appendChild(slide);
    });
    this.content.appendChild(this.track);
};

Slidelo.prototype._getSlideBy = function () {
    return this.opt.slideBy === "page" ? this.opt.items : this.opt.slideBy;
};

Slidelo.prototype._createControls = function () {
    this.prevBtn = this.opt.prevButton
        ? document.querySelector(this.opt.prevButton)
        : document.createElement("button");
    this.nextBtn = this.opt.nextButton
        ? document.querySelector(this.opt.nextButton)
        : document.createElement("button");

    if (!this.opt.prevButton) {
        this.prevBtn.textContent = this.opt.controlsText[0];
        this.prevBtn.className = "slidelo-prev";
        this.content.appendChild(this.prevBtn);
    }

    if (!this.opt.nextButton) {
        this.nextBtn.textContent = this.opt.controlsText[1];
        this.nextBtn.className = "slidelo-next";
        this.content.appendChild(this.nextBtn);
    }

    const slideBy = this._getSlideBy();

    this.prevBtn.onclick = () => this.moveSlide(-slideBy);
    this.nextBtn.onclick = () => this.moveSlide(slideBy);
};

Slidelo.prototype._getSlideCount = function () {
    return this.originalSlides.length;
};

Slidelo.prototype._createNav = function () {
    this.navWrapper = document.createElement("div");
    this.navWrapper.classList.add("slidelo-nav");

    const slideCount = this._getSlideCount();
    const pageCount = Math.ceil(slideCount / this.opt.items);

    for (let i = 0; i < pageCount; i++) {
        const dot = document.createElement("button");
        dot.classList.add("slidelo-dot");

        if (i === 0) {
            dot.classList.add("active");
        }

        dot.onclick = () => {
            this.currentIndex = this.opt.loop
                ? i * this.opt.items + this._getCloneCount()
                : i * this.opt.items;
            this._updatePosition();
        };

        this.navWrapper.appendChild(dot);
    }

    this.container.appendChild(this.navWrapper);
};

Slidelo.prototype.moveSlide = function (step) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    const maxIndex = this.slides.length - this.opt.items;

    this.currentIndex = Math.min(
        Math.max(this.currentIndex + step, 0),
        maxIndex,
    );

    setTimeout(() => {
        if (this.opt.loop) {
            const slideCount = this._getSlideCount();

            if (this.currentIndex < this._getCloneCount()) {
                this.currentIndex += slideCount;
                this._updatePosition(true);
            } else if (this.currentIndex > slideCount) {
                this.currentIndex -= slideCount;
                this._updatePosition(true);
            }
        }
        this.isAnimating = false;
    }, this.opt.speed);

    this._updatePosition();
};

Slidelo.prototype._updateNav = function () {
    if (!this.navWrapper) return;

    let realIndex = this.currentIndex;

    if (this.opt.loop) {
        const slideCount = this._getSlideCount();
        realIndex =
            (this.currentIndex - this._getCloneCount() + slideCount) %
            slideCount;
    }

    const pageIndex = Math.floor(realIndex / this.opt.items);

    const dots = Array.from(this.navWrapper.children);

    dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === pageIndex);
    });
};

Slidelo.prototype._updatePosition = function (instant = false) {
    this.track.style.transition = instant
        ? "none"
        : `transform ease ${this.opt.speed / 1000}s`;
    this.offset = -(this.currentIndex * (100 / this.opt.items));
    this.track.style.transform = `TranslateX(${this.offset}%)`;

    if (this.opt.nav && !instant) {
        this._updateNav();
    }
};
