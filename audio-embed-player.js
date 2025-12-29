(function () {
    console.log("🎧 Audio Embed Player loaded");

    function createAudioButton(src) {
        const wrapper = document.createElement("span");
        wrapper.style.display = "inline-flex";
        wrapper.style.alignItems = "center";
        wrapper.style.gap = "6px";

        const button = document.createElement("button");
        button.textContent = "▶ Play";
        button.style.cursor = "pointer";
        button.style.padding = "2px 6px";

        const audio = new Audio(src);
        audio.preload = "metadata";

        button.onclick = () => {
            if (audio.paused) {
                audio.play();
                button.textContent = "⏸ Pause";
            } else {
                audio.pause();
                button.textContent = "▶ Play";
            }
        };

        audio.onended = () => {
            button.textContent = "▶ Play";
        };

        wrapper.appendChild(button);
        return wrapper;
    }

    function processMessage(messageEl) {
        if (!messageEl || messageEl.dataset.audioProcessed) return;
        messageEl.dataset.audioProcessed = "true";

        const textNodes = [...messageEl.childNodes].filter(n => n.nodeType === Node.TEXT_NODE);

        for (const node of textNodes) {
            const text = node.textContent;

            // [audio:filename.wav]
            const audioTagRegex = /\[audio:(.+?\.(wav|mp3|ogg))\]/gi;

            if (!audioTagRegex.test(text)) continue;

            const fragment = document.createDocumentFragment();
            let lastIndex = 0;

            text.replace(audioTagRegex, (match, src, _, index) => {
                fragment.appendChild(document.createTextNode(text.slice(lastIndex, index)));
                fragment.appendChild(createAudioButton(src));
                lastIndex = index + match.length;
            });

            fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
            node.replaceWith(fragment);
        }
    }

    function scanChat() {
        document.querySelectorAll(".mes_text").forEach(processMessage);
    }

    // Initial scan
    scanChat();

    // Watch for new messages
    const observer = new MutationObserver(scanChat);
    observer.observe(document.body, { childList: true, subtree: true });
})();
