
/* ==========================================
   PREMIUM CHRISTMAS GIFT WEBSITE
   COMPLETE JAVASCRIPT
========================================== */


/* ==========================================
   01. REDUCED MOTION
========================================== */

const reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ==========================================
   02. PREMIUM SOUND ENGINE
========================================== */

let soundContext = null;
let soundEnabled = true;

function getSoundContext() {

    if (!soundEnabled) return null;

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return null;

    if (!soundContext) {
        soundContext = new AudioContextClass();
    }

    if (soundContext.state === "suspended") {
        soundContext.resume().catch(() => {});
    }

    return soundContext;
}


/* PLAY ONE SOUND */

function playTone(
    frequency,
    duration,
    volume,
    type = "sine",
    delay = 0
) {

    const ctx = getSoundContext();

    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const start = ctx.currentTime + delay;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
        frequency,
        start
    );

    gain.gain.setValueAtTime(0.001, start);

    gain.gain.exponentialRampToValueAtTime(
        volume,
        start + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
}


/* SOUND PRESETS */

function playButtonSound(type = "click") {

    const sounds = {

        click: () => {
            playTone(650, 0.07, 0.035);
        },

        keypad: () => {
            playTone(780, 0.09, 0.04);
        },

        delete: () => {
            playTone(390, 0.10, 0.035);
        },

        puzzle: () => {
            playTone(560, 0.08, 0.04);
        },

        shuffle: () => {
            playTone(660, 0.12, 0.04);
            playTone(880, 0.16, 0.035, "sine", 0.10);
        },

        magic: () => {
            playTone(880, 0.35, 0.045);
            playTone(1174.66, 0.40, 0.04, "sine", 0.13);
            playTone(1567.98, 0.45, 0.03, "sine", 0.25);
        },

        close: () => {
            playTone(520, 0.12, 0.035);
        },

        success: () => {
            playTone(523.25, 0.35, 0.04);
            playTone(659.25, 0.35, 0.04, "sine", 0.15);
            playTone(783.99, 0.45, 0.04, "sine", 0.30);
            playTone(1046.50, 0.60, 0.04, "sine", 0.45);
        }

    };

    if (sounds[type]) {
        sounds[type]();
    } else {
        sounds.click();
    }
}


/* GLOBAL BUTTON SOUND DETECTION */

document.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (button) {

        if (button.disabled) return;

        // These buttons have their own sound handlers.
        if (button.id === "fingerButton") return;

        if (button.id === "openBouquet") {
            playButtonSound("magic");
            return;
        }

        if (button.id === "scrollTrigger") {
            playButtonSound("magic");
            return;
        }

        if (button.dataset.number !== undefined) {
            playButtonSound("keypad");
            return;
        }

        if (
            button.id === "clearCode" ||
            button.id === "deleteCode"
        ) {
            playButtonSound("delete");
            return;
        }

        if (button.classList.contains("puzzle-tile")) {
            playButtonSound("puzzle");
            return;
        }

        if (button.id === "shufflePuzzle") {
            playButtonSound("shuffle");
            return;
        }

        if (button.id === "closeLightbox") {
            playButtonSound("close");
            return;
        }

        playButtonSound("click");
        return;
    }

    if (event.target.closest(".photo-card")) {
        playButtonSound("click");
    }

}, true);


/* ==========================================
   03. SCREEN NAVIGATION
========================================== */

const screens = document.querySelectorAll(".screen");

function showScreen(screenId) {

    screens.forEach(screen => {
        screen.classList.remove("active");
    });

    const targetScreen =
        document.getElementById(screenId);

    if (!targetScreen) return;

    targetScreen.classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "auto" : "smooth"
    });
}


/* OPEN BOUQUET */

const openBouquet =
    document.getElementById("openBouquet");

openBouquet.addEventListener("click", () => {

    showScreen("lock");

    resetUnlockScreen();

});


/* ==========================================
   04. DUAL UNLOCK SYSTEM
========================================== */

const secretCode = "1225";

let enteredCode = "";
let checkingCode = false;
let fingerprintScanning = false;

const codeDots =
    document.querySelectorAll(".code-dot");

const lockMessage =
    document.getElementById("lockMessage");

const fingerButton =
    document.getElementById("fingerButton");

const fingerScanner =
    document.getElementById("fingerScanner");

const fingerMessage =
    document.getElementById("fingerMessage");

const fingerPanel =
    document.getElementById("fingerPanel");

const pinPanel =
    document.getElementById("pinPanel");

const unlockTabs =
    document.querySelectorAll(".unlock-tab");

const backWelcome =
    document.getElementById("backWelcome");


/* SWITCH UNLOCK METHODS */

unlockTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        if (fingerprintScanning || checkingCode) return;

        const method = tab.dataset.method;

        unlockTabs.forEach(item => {
            item.classList.remove("active");
        });

        tab.classList.add("active");

        fingerPanel.classList.toggle(
            "active",
            method === "finger"
        );

        pinPanel.classList.toggle(
            "active",
            method === "pin"
        );

        playButtonSound("click");

    });

});


/* UPDATE PIN DOTS */

function updateCodeDisplay() {

    codeDots.forEach((dot, index) => {

        dot.classList.toggle(
            "filled",
            index < enteredCode.length
        );

    });

}


/* RESET UNLOCK SCREEN */

function resetUnlockScreen() {

    enteredCode = "";

    checkingCode = false;
    fingerprintScanning = false;

    updateCodeDisplay();

    lockMessage.textContent = "";

    fingerMessage.textContent =
        "Waiting for fingerprint...";

    fingerScanner.classList.remove(
        "scanning",
        "success",
        "error"
    );

    fingerButton.disabled = false;

    fingerButton.innerHTML =
        '<i class="fa-solid fa-fingerprint"></i> SCAN FINGERPRINT';

    unlockTabs.forEach(tab => {

        tab.classList.toggle(
            "active",
            tab.dataset.method === "finger"
        );

    });

    fingerPanel.classList.add("active");
    pinPanel.classList.remove("active");

}


/* SUCCESSFUL UNLOCK */

function unlockGift() {

    checkingCode = true;
    fingerprintScanning = false;

    playButtonSound("success");

    fingerButton.disabled = true;

    setTimeout(() => {

        showScreen("gift");

        enteredCode = "";

        updateCodeDisplay();

        lockMessage.textContent = "";

        fingerMessage.textContent =
            "Welcome to your surprise ♡";

        fingerScanner.classList.remove(
            "scanning",
            "success",
            "error"
        );

        fingerButton.disabled = false;

        fingerButton.innerHTML =
            '<i class="fa-solid fa-fingerprint"></i> SCAN FINGERPRINT';

        checkingCode = false;

    }, 900);

}


/* PIN AUTHENTICATION */

function checkCode() {

    if (
        enteredCode.length !== 4 ||
        checkingCode
    ) {
        return;
    }

    checkingCode = true;

    if (enteredCode === secretCode) {

        lockMessage.textContent =
            "Access granted ♡";

        unlockGift();

    } else {

        lockMessage.textContent =
            "Incorrect code. Try again ♡";

        playButtonSound("delete");

        setTimeout(() => {

            enteredCode = "";

            updateCodeDisplay();

            lockMessage.textContent = "";

            checkingCode = false;

        }, 900);

    }

}


/* NUMBER KEYPAD */

document.querySelectorAll("[data-number]").forEach(button => {

    button.addEventListener("click", () => {

        if (
            enteredCode.length >= 4 ||
            checkingCode
        ) {
            return;
        }

        enteredCode += button.dataset.number;

        updateCodeDisplay();

        if (enteredCode.length === 4) {
            checkCode();
        }

    });

});


/* CLEAR PIN */

document.getElementById("clearCode").addEventListener("click", () => {

    if (checkingCode) return;

    enteredCode = "";

    lockMessage.textContent = "";

    updateCodeDisplay();

});


/* DELETE PIN */

document.getElementById("deleteCode").addEventListener("click", () => {

    if (checkingCode) return;

    enteredCode = enteredCode.slice(0, -1);

    lockMessage.textContent = "";

    updateCodeDisplay();

});


/* KEYBOARD SUPPORT */

document.addEventListener("keydown", event => {

    if (
        !document.getElementById("lock")
            .classList.contains("active")
    ) {
        return;
    }

    if (
        !pinPanel.classList.contains("active") ||
        checkingCode
    ) {
        return;
    }

    if (/^[0-9]$/.test(event.key)) {

        if (enteredCode.length < 4) {

            enteredCode += event.key;

            updateCodeDisplay();

            playButtonSound("keypad");

            if (enteredCode.length === 4) {
                checkCode();
            }

        }

    }

    if (event.key === "Backspace") {

        enteredCode = enteredCode.slice(0, -1);

        updateCodeDisplay();

        playButtonSound("delete");

    }

    if (event.key === "Escape") {

        enteredCode = "";

        updateCodeDisplay();

        lockMessage.textContent = "";

    }

});


/* FINGERPRINT ANIMATION
   VISUAL SIMULATION ONLY
*/

fingerButton.addEventListener("click", () => {

    if (
        fingerprintScanning ||
        checkingCode
    ) {
        return;
    }

    fingerprintScanning = true;

    fingerScanner.classList.remove(
        "success",
        "error"
    );

    fingerScanner.classList.add("scanning");

    fingerMessage.textContent =
        "Scanning fingerprint...";

    fingerButton.disabled = true;

    fingerButton.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> SCANNING...';

    playButtonSound("magic");

    setTimeout(() => {

        fingerScanner.classList.remove("scanning");

        fingerScanner.classList.add("success");

        fingerMessage.textContent =
            "Fingerprint animation complete! ♡";

        fingerButton.innerHTML =
            '<i class="fa-solid fa-check"></i> UNLOCKING...';

        unlockGift();

    }, 2200);

});


/* BACK TO WELCOME */

backWelcome.addEventListener("click", () => {

    if (
        fingerprintScanning ||
        checkingCode
    ) {
        return;
    }

    resetUnlockScreen();

    showScreen("welcome");

});


/* ==========================================
   05. PREMIUM UNROLLING LETTER
========================================== */

const scrollContainer =
    document.getElementById("scrollContainer");

const scrollTrigger =
    document.getElementById("scrollTrigger");

const parchment =
    document.getElementById("parchment");

const parchmentInner =
    parchment.querySelector(".parchment-inner");

const scrollHint =
    document.getElementById("scrollHint");

let scrollOpened = false;


scrollTrigger.addEventListener("click", () => {

    if (scrollOpened) return;

    scrollOpened = true;

    requestAnimationFrame(() => {

        const paperHeight =
            parchmentInner.scrollHeight;

        parchment.style.setProperty(
            "--paper-height",
            paperHeight + "px"
        );


        /* WATERCOLOUR STAINS */

        const stainLayer =
            document.createElement("div");

        stainLayer.className =
            "paper-stain-layer";

        stainLayer.setAttribute(
            "aria-hidden",
            "true"
        );

        const watercolorPalette = [

            ["#d77c8d", "#f2b7b8"],
            ["#b89acb", "#e3c8df"],
            ["#e6ad75", "#f4d5a3"],
            ["#9eb9a0", "#d4dfc4"],
            ["#8fb8c8", "#c7e0e5"],
            ["#d7bd75", "#f0dfaa"]

        ];

        const shapes = [

            "58% 42% 63% 37% / 43% 58% 42% 57%",
            "42% 58% 35% 65% / 55% 38% 62% 45%",
            "65% 35% 52% 48% / 38% 62% 39% 61%",
            "48% 52% 68% 32% / 62% 42% 58% 38%"

        ];


        /* CREATE WATERCOLOR MARKS */

        for (let i = 0; i < 24; i++) {

            const stain =
                document.createElement("span");

            const colors =
                watercolorPalette[
                    i % watercolorPalette.length
                ];

            const width =
                85 + Math.random() * 125;

            const height =
                55 + Math.random() * 100;

            const left =
                Math.random() * 88;

            const top =
                25 + Math.random() *
                Math.max(0, paperHeight - 100);

            stain.className = "paper-stain";

            stain.style.left = left + "%";
            stain.style.top = top + "px";

            stain.style.setProperty(
                "--stain-width",
                width + "px"
            );

            stain.style.setProperty(
                "--stain-height",
                height + "px"
            );

            stain.style.setProperty(
                "--stain-color",
                colors[0]
            );

            stain.style.setProperty(
                "--stain-color-soft",
                colors[1]
            );

            stain.style.setProperty(
                "--stain-rotation",
                (Math.random() * 70 - 35) + "deg"
            );

            stain.style.setProperty(
                "--stain-shape",
                shapes[i % shapes.length]
            );

            stain.style.setProperty(
                "--stain-opacity",
                (0.20 + Math.random() * 0.17).toFixed(2)
            );

            stainLayer.appendChild(stain);

        }


        /* INK FLECKS */

        for (let i = 0; i < 42; i++) {

            const fleck =
                document.createElement("span");

            const colors =
                watercolorPalette[
                    i % watercolorPalette.length
                ];

            fleck.className = "paper-ink-fleck";

            fleck.style.left =
                (Math.random() * 96 + 2) + "%";

            fleck.style.top =
                (Math.random() *
                    Math.max(1, paperHeight - 12)) + "px";

            fleck.style.setProperty(
                "--fleck-size",
                (3 + Math.random() * 9) + "px"
            );

            fleck.style.setProperty(
                "--fleck-color",
                colors[0]
            );

            stainLayer.appendChild(fleck);

        }


        parchment.prepend(stainLayer);

        scrollContainer.classList.add("open");

    });


    scrollTrigger.setAttribute(
        "aria-expanded",
        "true"
    );

    scrollHint.textContent =
        "A little message, written from my heart ♡";


    /* REVEAL LETTER ELEMENTS */

    const revealItems =
        parchmentInner.querySelectorAll(
            ".parchment-decoration, .letter-date, h2, p, .scroll-signature"
        );

    revealItems.forEach(item => {
        item.classList.add("scroll-reveal");
    });


    /* REVEAL WATERCOLOUR MARKS */

    const paperMarks =
        parchment.querySelectorAll(
            ".paper-stain, .paper-ink-fleck"
        );

    if ("IntersectionObserver" in window) {

        const colorObserver =
            new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add("is-visible");

                            observer.unobserve(entry.target);

                        }

                    });

                },
                {
                    threshold: 0.08,
                    rootMargin: "0px 0px -25px 0px"
                }
            );

        paperMarks.forEach(mark => {
            colorObserver.observe(mark);
        });

    } else {

        paperMarks.forEach(mark => {
            mark.classList.add("is-visible");
        });

    }


    /* REVEAL TEXT ON SCROLL */

    if ("IntersectionObserver" in window) {

        const revealObserver =
            new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add("is-visible");

                            observer.unobserve(entry.target);

                        }

                    });

                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -35px 0px"
                }
            );

        revealItems.forEach(item => {
            revealObserver.observe(item);
        });

    } else {

        revealItems.forEach(item => {
            item.classList.add("is-visible");
        });

    }


    /* GOLDEN AND ROSE SPARKLES */

    const symbols = [
        "♡", "✦", "✧", "♥", "✨", "❀"
    ];

    for (let i = 0; i < 42; i++) {

        const sparkle =
            document.createElement("span");

        sparkle.className = "scroll-sparkle";

        sparkle.textContent =
            symbols[
                Math.floor(Math.random() * symbols.length)
            ];

        sparkle.style.left =
            (Math.random() * 90 + 5) + "%";

        sparkle.style.top =
            (45 + Math.random() * 65) + "px";

        sparkle.style.color =
            i % 2 === 0 ? "#ffe5b4" : "#ffb6c9";

        sparkle.style.fontSize =
            (Math.random() * 15 + 11) + "px";

        sparkle.style.setProperty(
            "--drift",
            (Math.random() * 90 - 45) + "px"
        );

        scrollContainer.appendChild(sparkle);

        setTimeout(() => {
            sparkle.remove();
        }, 2600);

    }


    /* SCROLL TO LETTER */

    setTimeout(() => {

        parchment.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start"
        });

    }, 1800);

});


/* ==========================================
   06. SPARKLE ANIMATION STYLE
========================================== */

const sparkleStyle =
    document.createElement("style");

sparkleStyle.textContent = `

@keyframes letterSparkle {

    0% {
        opacity: 0;
        transform: translateY(0) scale(.3) rotate(0);
    }

    30% {
        opacity: 1;
    }

    100% {
        opacity: 0;
        transform: translateY(-130px) scale(1.5) rotate(180deg);
    }

}

`;

document.head.appendChild(sparkleStyle);


/* ==========================================
   07. FALLING SNOW
========================================== */

const snowContainer =
    document.getElementById("snow");

function createSnow() {

    if (!snowContainer) return;

    const snowflake =
        document.createElement("span");

    snowflake.className = "snowflake";

    snowflake.textContent = "❄";

    snowflake.style.left =
        Math.random() * 100 + "vw";

    snowflake.style.fontSize =
        (Math.random() * 10 + 8) + "px";

    snowflake.style.animationDuration =
        (Math.random() * 5 + 5) + "s";

    snowflake.style.opacity =
        Math.random() * 0.6 + 0.2;

    snowContainer.appendChild(snowflake);

    setTimeout(() => {
        snowflake.remove();
    }, 11000);

}


/* SAME EFFECT ON DESKTOP AND MOBILE */

const snowInterval =
    setInterval(createSnow, 250);


/* ==========================================
   08. PHOTO LIGHTBOX
========================================== */

const lightbox =
    document.getElementById("lightbox");

const lightboxImage =
    document.getElementById("lightboxImage");

const lightboxCaption =
    document.getElementById("lightboxCaption");

const photoCards =
    document.querySelectorAll(".photo-card");


/* OPEN PHOTO */

photoCards.forEach(card => {

    card.addEventListener("click", () => {

        const image =
            card.querySelector("img");

        if (
            !image ||
            !image.getAttribute("src") ||
            image.getAttribute("src") === "#"
        ) {
            return;
        }

        if (
            !image.complete ||
            image.naturalWidth === 0
        ) {
            return;
        }

        lightboxImage.src = image.src;

        lightboxImage.alt = image.alt;

        lightboxCaption.textContent =
            card.dataset.caption || "";

        lightbox.classList.add("active");

        document.getElementById("closeLightbox").focus();

    });

});


/* CLOSE LIGHTBOX */

function closeLightbox() {

    lightbox.classList.remove("active");

    lightboxImage.src = "";

    lightboxCaption.textContent = "";

}


document.getElementById("closeLightbox").addEventListener(
    "click",
    closeLightbox
);


/* CLOSE WHEN CLICKING OUTSIDE */

lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {
        closeLightbox();
    }

});


/* ESCAPE TO CLOSE */

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        lightbox.classList.contains("active")
    ) {
        closeLightbox();
    }

});


/* ==========================================
   09. SWEET PICTURE PUZZLE GAME
========================================== */

const sweetVideo =
    document.getElementById("sweetVideo");

const puzzleSection =
    document.getElementById("puzzleSection");

const puzzleBoard =
    document.getElementById("puzzleBoard");

const moveCount =
    document.getElementById("moveCount");

const puzzleMessage =
    document.getElementById("puzzleMessage");

const flowerSurprise =
    document.getElementById("flowerSurprise");


let puzzle = [];

let moves = 0;

let puzzleCompleted = false;

let surpriseShown = false;


/* CREATE PUZZLE */

function renderPuzzle() {

    puzzleBoard.innerHTML = "";

    puzzle.forEach((tile, index) => {

        const button =
            document.createElement("button");

        button.className = "puzzle-tile";

        button.type = "button";

        if (tile === 8) {

            button.classList.add("empty");

            button.disabled = true;

            button.setAttribute(
                "aria-label",
                "Empty space"
            );

        } else {

            const column = tile % 3;

            const row = Math.floor(tile / 3);

            button.style.backgroundPosition =
                `${column * 50}% ${row * 50}%`;

            button.setAttribute(
                "aria-label",
                `Puzzle tile ${tile + 1}`
            );

            button.addEventListener("click", () => {
                moveTile(index);
            });

        }

        puzzleBoard.appendChild(button);

    });

}


/* CHECK NEIGHBORS */

function areNeighbors(index1, index2) {

    const row1 = Math.floor(index1 / 3);
    const col1 = index1 % 3;

    const row2 = Math.floor(index2 / 3);
    const col2 = index2 % 3;

    return (
        Math.abs(row1 - row2) +
        Math.abs(col1 - col2)
    ) === 1;

}


/* MOVE TILES */

function moveTile(index) {

    if (puzzleCompleted) return;

    const emptyIndex = puzzle.indexOf(8);

    if (!areNeighbors(index, emptyIndex)) return;

    [
        puzzle[index],
        puzzle[emptyIndex]
    ] = [
        puzzle[emptyIndex],
        puzzle[index]
    ];

    moves++;

    moveCount.textContent = moves;

    renderPuzzle();

    checkPuzzle();

}


/* SHUFFLE PUZZLE */

function shufflePuzzle() {

    puzzle = [
        0, 1, 2,
        3, 4, 5,
        6, 7, 8
    ];

    let previousEmpty = -1;

    /* LEGAL MOVES GUARANTEE SOLVABILITY */

    for (let i = 0; i < 120; i++) {

        const emptyIndex =
            puzzle.indexOf(8);

        const possibleMoves = [];

        for (let j = 0; j < 9; j++) {

            if (
                areNeighbors(j, emptyIndex) &&
                j !== previousEmpty
            ) {
                possibleMoves.push(j);
            }

        }

        const randomIndex =
            possibleMoves[
                Math.floor(
                    Math.random() * possibleMoves.length
                )
            ];

        [
            puzzle[emptyIndex],
            puzzle[randomIndex]
        ] = [
            puzzle[randomIndex],
            puzzle[emptyIndex]
        ];

        previousEmpty = emptyIndex;

    }


    /* AVOID ALREADY SOLVED PUZZLE */

    if (
        puzzle.every((tile, index) => tile === index)
    ) {
        shufflePuzzle();
        return;
    }


    moves = 0;

    puzzleCompleted = false;

    moveCount.textContent = "0";

    puzzleMessage.textContent =
        "You can do it! ♡";

    puzzleMessage.classList.remove(
        "puzzle-complete"
    );

    renderPuzzle();

}


/* CHECK IF SOLVED */

function checkPuzzle() {

    const solved = puzzle.every(
        (tile, index) => tile === index
    );

    if (!solved) return;

    puzzleCompleted = true;

    puzzleMessage.textContent =
        "You did it! You completed the puzzle! ♡";

    puzzleMessage.classList.add(
        "puzzle-complete"
    );

    playButtonSound("success");


    /* REVEAL FINAL FLOWER SURPRISE */

    if (!surpriseShown) {

        surpriseShown = true;

        setTimeout(() => {

            flowerSurprise.classList.add("show");

            flowerSurprise.scrollIntoView({
                behavior: reduceMotion ? "auto" : "smooth",
                block: "center"
            });

            // START COUNTDOWN AFTER FLOWER REVEAL
            startFinalCountdown();

        }, 1500);

    }

}


/* SHUFFLE BUTTON */

document.getElementById("shufflePuzzle").addEventListener(
    "click",
    () => {

        if (surpriseShown) return;

        shufflePuzzle();

    }
);


/* ==========================================
   10. VIDEO FINISHED
========================================== */

sweetVideo.addEventListener("ended", () => {

    if (
        surpriseShown ||
        puzzleSection.classList.contains("show")
    ) {
        return;
    }

    shufflePuzzle();

    puzzleSection.classList.add("show");

    setTimeout(() => {

        puzzleSection.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start"
        });

    }, 300);

});


/* ==========================================
   11. PAUSE VIDEO WHEN PAGE IS HIDDEN
========================================== */

document.addEventListener("visibilitychange", () => {

    if (
        document.hidden &&
        !sweetVideo.paused
    ) {
        sweetVideo.pause();
    }

});


/* ==========================================
   12. INITIALIZE PUZZLE
========================================== */

shufflePuzzle();


/* ==========================================
   13. FINAL FLOWER 10-SECOND COUNTDOWN
========================================== */

let finalCountdownStarted = false;

let finalCountdownInterval = null;

let finalRedirectTimeout = null;


function startFinalCountdown() {

    // PREVENT DUPLICATE COUNTDOWNS

    if (finalCountdownStarted) return;


    const timerDisplay =
        document.getElementById("countdownTimer");

    const messageDisplay =
        document.getElementById("countdownMessage");


    // CHECK REQUIRED ELEMENTS

    if (!timerDisplay || !messageDisplay) {

        console.error(
            "Countdown elements are missing from the HTML."
        );

        return;

    }


    finalCountdownStarted = true;

    let remainingTime = 5;


    timerDisplay.textContent = remainingTime;

    messageDisplay.textContent =
        "Enjoy this little surprise ♡";


    finalCountdownInterval = setInterval(() => {

        remainingTime--;

        timerDisplay.textContent = remainingTime;


        if (
            remainingTime <= 5 &&
            remainingTime > 0
        ) {

            messageDisplay.textContent =
                "A few more seconds of this little surprise ♡";

        }


        if (remainingTime <= 0) {

            clearInterval(finalCountdownInterval);

            finalCountdownInterval = null;

            timerDisplay.textContent = "0";

            messageDisplay.textContent =
                "Thank you for visiting. Goodbye! ♡";


            finalRedirectTimeout = setTimeout(() => {

                window.location.replace("Flower.html");

            }, 300);

        }

    }, 1000);

}


/* ==========================================
   END OF CHRISTMAS GIFT WEBSITE
========================================== */