//META{"name":"WordReact"}*//

class WordReact {
    getName() {
        return "WordReact";
    }

    getDescription() {
        return "Adds a 'Word React' option to the message context menu, allowing you to react with a configurable word.";
    }

    getVersion() {
        return "1.0.0";
    }

    getAuthor() {
        return "Jules";
    }

    start() {
        this.initialize();

        this.contextMenuUnpatch = BdApi.ContextMenu.patch("message", (menu, props) => {
            menu.props.children.push(
                BdApi.ContextMenu.buildMenuItem({
                    label: "Word React",
                    action: () => this.reactWithWord(props.message),
                })
            );
        });
    }

    stop() {
        if (this.contextMenuUnpatch) {
            this.contextMenuUnpatch();
        }
    }

    initialize() {
        this.settings = BdApi.loadData("WordReact", "settings") || { word: "word" };
    }

    getSettingsPanel() {
        const panel = document.createElement("div");
        panel.style.padding = "10px";

        const label = document.createElement("label");
        label.textContent = "Word to React With:";
        label.style.marginRight = "10px";

        const input = document.createElement("input");
        input.type = "text";
        input.value = this.settings.word;
        input.addEventListener("change", () => {
            this.settings.word = input.value;
            BdApi.saveData("WordReact", "settings", this.settings);
        });

        panel.appendChild(label);
        panel.appendChild(input);

        return panel;
    }

    reactWithWord(message) {
        const word = this.settings.word.toLowerCase();
        if (!word || word.length === 0) {
            BdApi.showToast("Word React: No word configured.", { type: "error" });
            return;
        }

        if (word.length > 20) {
            BdApi.showToast("Word React: Word is too long (max 20 characters).", { type: "error" });
            return;
        }

        const regionalIndicatorA = 0x1F1E6;
        const addReaction = BdApi.findModuleByProps("addReaction").addReaction;

        for (let i = 0; i < word.length; i++) {
            const letter = word[i];
            if (letter >= "a" && letter <= "z") {
                const emoji = String.fromCodePoint(regionalIndicatorA + (letter.charCodeAt(0) - "a".charCodeAt(0)));
                setTimeout(() => {
                    try {
                        addReaction(message.channel_id, message.id, { name: emoji, id: null });
                    } catch (error) {
                        console.error("Word React: Failed to add reaction.", error);
                        BdApi.showToast("Word React: Failed to add reaction.", { type: "error" });
                    }
                }, i * 750);
            }
        }
    }
}
