
let lastGameSettings = {};
let activeGame = null;
let players = [];
let currentPlayerIndex = 0;
let revealedWord = "";
let revealRequest = false;
let isHoldingReveal = false;

const playerInput = document.getElementById("playerName");
const playerList = document.getElementById("playerList");
const playerCount = document.getElementById("playerCount");
const message = document.getElementById("message");

// PLAYER COLOURS

const playerColors = [
    {
        name: "Electric Cyan",
        start: "#00E5FF",
        end: "#00AFCB",
        glow: "rgba(0, 229, 255, 0.45)",
        title: "#075B6B",
        subtitle: "#087E91",
        light: "linear-gradient(145deg, #F0FDFF, #DDF9FC)",
        border: "#A5EDF5",
        text: "#16899A"
    },
    {
        name: "Neon Lime",
        start: "#C8FF35",
        end: "#9DDC13",
        glow: "rgba(200, 255, 53, 0.45)",
        title: "#426000",
        subtitle: "#557A0B",
        light: "linear-gradient(145deg, #FAFFE9, #EDFACB)",
        border: "#D8F49B",
        text: "#648A11"
    },
    {
        name: "Vibrant Purple",
        start: "#B47AFF",
        end: "#8745E8",
        glow: "rgba(155, 92, 255, 0.45)",
        title: "#FFFFFF",
        subtitle: "#F4E9FF",
        light: "linear-gradient(145deg, #F8F2FF, #EDE2FF)",
        border: "#D7C0FF",
        text: "#7040B0"
    },
    {
        name: "Sunset Coral",
        start: "#FF907A",
        end: "#FF634D",
        glow: "rgba(255, 118, 94, 0.45)",
        title: "#FFFFFF",
        subtitle: "#FFF0EC",
        light: "linear-gradient(145deg, #FFF6F3, #FFE9E3)",
        border: "#FFC2B6",
        text: "#B85443"
    },
    {
        name: "Candy Pink",
        start: "#FF8CC5",
        end: "#F34B9C",
        glow: "rgba(255, 105, 180, 0.45)",
        title: "#FFFFFF",
        subtitle: "#FFF0F7",
        light: "linear-gradient(145deg, #FFF7FB, #FFEAF4)",
        border: "#FFC1DE",
        text: "#B64D83"
    },
    {
        name: "Sky Blue",
        start: "#79C5FF",
        end: "#3998EF",
        glow: "rgba(85, 175, 255, 0.45)",
        title: "#FFFFFF",
        subtitle: "#EDF7FF",
        light: "linear-gradient(145deg, #F4FAFF, #E5F2FF)",
        border: "#B8DCFF",
        text: "#397DBB"
    }
];

function getPlayerColor(index) {
    return playerColors[index % playerColors.length];
}

// MESSAGES

function showMessage(text, color = "#e04444") {
    message.innerText = text;
    message.style.color = color;
}

// ADD PLAYER

function addPlayer() {
    let name = playerInput.value.trim();

    if (name === "") {
        showMessage("Please enter a player name.");
        return;
    }

    if (players.length >= 15) {
        showMessage("Maximum 15 players allowed.");
        return;
    }

    if (players.some(p => p.toLowerCase() === name.toLowerCase())) {
        showMessage("This name already exists.");
        return;
    }

    players.push(name);
    playerInput.value = "";

    showPlayers();
    showMessage("Player added successfully!", "green");

    playerInput.focus();
}

// REMOVE PLAYER

function removePlayer(index) {
    players.splice(index, 1);
    showPlayers();
    showMessage("Player removed.", "#8978b8");
}

// DISPLAY PLAYERS

function showPlayers() {
    playerList.innerHTML = "";

    players.forEach((player, index) => {
        let item = document.createElement("div");
        item.className = "player-item";

        let name = document.createElement("span");
        name.textContent = (index + 1) + ". " + player;

        let remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";

        remove.addEventListener("click", function() {
            removePlayer(index);
        });

        item.appendChild(name);
        item.appendChild(remove);

        playerList.appendChild(item);
    });

    playerCount.innerText = "Players: " + players.length + "/15";
}

// START GAME - OFFLINE

function startGame() {
    let imposterCount = Number(
        document.getElementById("imposterCount").value
    );

    let category = document.getElementById("category").value;

    if (players.length < 3) {
        showMessage("You need at least 3 players!");
        return;
    }

    if (
        imposterCount < 1 ||
        imposterCount > Math.min(3, players.length - 1)
    ) {
        showMessage("Invalid number of imposters!");
        return;
    }

    try {
        lastGameSettings = {
            players: [...players],
            imposter_count: imposterCount,
            category: category
        };

        activeGame = createGame(
            players,
            imposterCount,
            category
        );

        currentPlayerIndex = 0;
        revealedWord = "";
        revealRequest = false;
        isHoldingReveal = false;

        showRevealScreen();

    } catch (error) {
        showMessage(error.message);
        console.error(error);
    }
}

// REVEAL SCREEN

function showRevealScreen() {
    document.querySelector(".container").innerHTML = `
        <div class="header">
            <div class="logo">IMPOSTER WHO?</div>
            <p>Trust Nobody. Find The Imposter.</p>
        </div>

        <div class="card" id="revealCard">

            <h2>PASS THE DEVICE</h2>

            <p>Give the device to:</p>

            <h1 id="currentPlayerName"></h1>

            <p id="revealInstruction">
                Make sure nobody else is looking!
            </p>

            <div id="wordArea"></div>

            <div id="playerProgress"></div>

        </div>

        <style>

            @keyframes revealPop {
                from {
                    opacity: 0;
                    transform: scale(0.85) translateY(15px);
                }
                to {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
            }

            .secret-reveal {
                min-height: 203px;
                box-sizing: border-box;
                margin: 20px 0;
                padding: 30px 20px;
                border-radius: 22px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
                background: var(--reveal-bg, linear-gradient(145deg, #f2eff9, #e9e3f4));
                border: 1px solid var(--reveal-border, #dcd3ed);
                box-shadow: var(--reveal-shadow, 0 12px 30px rgba(100, 80, 140, 0.10));
                animation: revealPop 0.5s ease;
            }

            .secret-reveal .word-label {
                color: var(--reveal-text, #8978b8);
                font-size: 13px;
                font-weight: 800;
                letter-spacing: 2px;
                margin-bottom: 12px;
            }

            .secret-reveal h1 {
                color: var(--reveal-text, #625281);
                font-size: 38px;
                margin: 10px 0;
                overflow-wrap: anywhere;
                animation: revealPop 0.5s ease;
            }

            .imposter-reveal {
                min-height: 203px;
                box-sizing: border-box;
                margin: 20px 0;
                padding: 25px 20px;
                border-radius: 22px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
                background: linear-gradient(145deg, #fbf0f0, #f3e3e5);
                border: 1px solid #ebd5d7;
                box-shadow: 0 12px 30px rgba(150, 90, 100, 0.10);
                animation: revealPop 0.5s ease;
            }

            .imposter-reveal .warning {
                color: #a65f68;
                font-size: 23px;
                font-weight: 900;
                line-height: 1.4;
                margin-bottom: 12px;
            }

            .imposter-reveal .word-label {
                color: #95636a;
                font-size: 13px;
                font-weight: 800;
                letter-spacing: 2px;
            }

            .imposter-reveal h1 {
                color: #a65f68;
                font-size: 38px;
                margin: 12px 0;
                overflow-wrap: anywhere;
            }

            .reveal-hold-box {
                position: relative;
                isolation: isolate;
                overflow: hidden;
                width: 100%;
                min-height: 203px;
                box-sizing: border-box;
                margin: 20px 0;
                padding: 25px 15px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 12px;
                background: linear-gradient(135deg, var(--hold-start), var(--hold-end));
                border: 2px solid rgba(255, 255, 255, 0.65);
                border-radius: 22px;
                cursor: pointer;
                user-select: none;
                -webkit-user-select: none;
                touch-action: none;
                box-shadow: 0 10px 25px var(--hold-glow), 0 0 15px var(--hold-glow);
                transition: transform 0.2s ease, box-shadow 0.3s ease;
            }

            .reveal-hold-box::before {
                content: "";
                position: absolute;
                z-index: -1;
                top: -60%;
                left: -100%;
                width: 65%;
                height: 220%;
                background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.65), transparent);
                transform: rotate(25deg);
                animation: holdShine 3s ease-in-out infinite;
            }

            @keyframes holdShine {
                0% { left: -100%; }
                60%, 100% { left: 150%; }
            }

            .reveal-hold-box:active {
                transform: scale(0.98);
                box-shadow: 0 5px 18px var(--hold-glow), 0 0 25px var(--hold-glow);
            }

            .reveal-hold-box span {
                position: relative;
                z-index: 1;
            }

            .hold-icon {
                font-size: 30px;
            }

            .hold-title {
                font-size: 20px;
                font-weight: 900;
                color: var(--hold-title);
                letter-spacing: 1px;
            }

            .hold-subtitle {
                font-size: 12px;
                font-weight: 800;
                color: var(--hold-subtitle);
                letter-spacing: 1px;
            }

            .hidden-message {
                min-height: 203px;
                box-sizing: border-box;
                padding: 20px;
                margin: 20px 0;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                background: #f5f3f8;
                border-radius: 22px;
                animation: revealPop 0.3s ease;
            }

            .progress-track {
                width: 100%;
                height: 7px;
                background: #eeeaf6;
                border-radius: 20px;
                overflow: hidden;
                margin-top: 22px;
            }

            .progress-fill {
                height: 100%;
                background: #8978b8;
                border-radius: 20px;
                transition: width 0.4s ease;
            }

            .progress-info {
                display: flex;
                justify-content: space-between;
                margin-top: 9px;
                font-size: 12px;
                color: #898594;
            }

            @media (prefers-reduced-motion: reduce) {
                .reveal-hold-box::before {
                    animation: none;
                }
            }

        </style>
    `;

    showCurrentPlayer();
}

// CURRENT PLAYER

function showCurrentPlayer() {
    revealedWord = "";
    isHoldingReveal = false;
    revealRequest = false;

    document.getElementById("currentPlayerName").innerText =
        players[currentPlayerIndex];

    let progress = ((currentPlayerIndex + 1) / players.length) * 100;

    document.getElementById("playerProgress").innerHTML = `
        <div class="progress-track">
            <div class="progress-fill" style="width: ${progress}%"></div>
        </div>

        <div class="progress-info">
            <span>Player ${currentPlayerIndex + 1} of ${players.length}</span>
            <span>${Math.round(progress)}%</span>
        </div>
    `;

    document.getElementById("revealInstruction").innerText =
        "Make sure nobody else is looking!";

    let color = getPlayerColor(currentPlayerIndex);

    document.getElementById("wordArea").innerHTML = `
        <button
            id="revealButton"
            class="reveal-hold-box"
            type="button"
            style="
                --hold-start: ${color.start};
                --hold-end: ${color.end};
                --hold-glow: ${color.glow};
                --hold-title: ${color.title};
                --hold-subtitle: ${color.subtitle};
            "
        >
            <span class="hold-icon">👆</span>
            <span class="hold-title">PRESS AND HOLD</span>
            <span class="hold-subtitle">
                TO REVEAL YOUR SECRET WORD
            </span>
        </button>
    `;

    let button = document.getElementById("revealButton");

    button.addEventListener("pointerdown", function(event) {
        event.preventDefault();
        isHoldingReveal = true;
        revealWord();
    });
}

// HIDE WORD WHEN SCREEN IS RELEASED

window.addEventListener("pointerup", function() {
    isHoldingReveal = false;

    if (revealedWord !== "") {
        hideWord();
    }
});

window.addEventListener("pointercancel", function() {
    isHoldingReveal = false;

    if (revealedWord !== "") {
        hideWord();
    }
});

// REVEAL WORD - OFFLINE

function revealWord() {
    if (revealRequest || revealedWord !== "") return;

    if (!activeGame) {
        showMessage("Please start a new game.");
        return;
    }

    revealRequest = true;

    try {
        if (!isHoldingReveal) {
            showWordHidden();
            return;
        }

        revealedWord = getPlayerRole(
            activeGame,
            currentPlayerIndex
        );

        let isImposter = activeGame.imposters.includes(
            currentPlayerIndex
        );

        let area = document.getElementById("wordArea");

        if (isImposter) {
            area.innerHTML = `
                <div class="imposter-reveal">

                    <div class="warning">
                        YOU ARE THE IMPOSTER!
                    </div>

                    <p class="word-label">YOUR WORD</p>

                    <h1>${escapeHTML(revealedWord)}</h1>

                    <p style="color:#95636a;">
                        Keep your identity secret!
                    </p>

                </div>
            `;
        } else {
            let color = getPlayerColor(currentPlayerIndex);

            area.innerHTML = `
                <div
                    class="secret-reveal"
                    style="
                        --reveal-bg: ${color.light};
                        --reveal-border: ${color.border};
                        --reveal-shadow: 0 12px 30px ${color.glow};
                        --reveal-text: ${color.text};
                    "
                >

                    <p class="word-label">YOUR SECRET WORD</p>

                    <h1>${escapeHTML(revealedWord)}</h1>

                    <p style="color:#756b87;">
                        Remember your word!
                    </p>

                </div>
            `;
        }

        document.getElementById("revealInstruction").innerText =
            "Release the screen to hide your word.";

    } catch (error) {
        showMessage(error.message);
        console.error(error);
    } finally {
        revealRequest = false;
    }
}

// HIDE WORD

function hideWord() {
    if (revealedWord === "") return;

    revealedWord = "";
    showWordHidden();
}

// WORD HIDDEN SCREEN

function showWordHidden() {
    revealedWord = "";

    document.getElementById("revealInstruction").innerText =
        "Your word is hidden.";

    let area = document.getElementById("wordArea");

    area.innerHTML = `
        <div class="hidden-message">
            <h3>WORD HIDDEN</h3>
            <p>Pass the device to the next player.</p>
        </div>
    `;

    let nextButton = document.createElement("button");

    nextButton.className = "start-btn";

    if (currentPlayerIndex < players.length - 1) {

        nextButton.innerText = "NEXT PLAYER →";

        nextButton.addEventListener("click", function() {
            currentPlayerIndex++;
            showCurrentPlayer();
        });

    } else {

        nextButton.innerText = "START STATEMENT ROUND →";

        nextButton.addEventListener("click", function() {
            startStatementRound();
        });

    }

    area.appendChild(nextButton);
}

// ESCAPE HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// DISCUSSION ROUND

function startStatementRound() {

    let starter = players[
        Math.floor(Math.random() * players.length)
    ];

    document.querySelector(".container").innerHTML = `
        <div class="header">
            <div class="logo">IMPOSTER WHO?</div>
            <p>Statement Round</p>
        </div>

        <div class="card">

            <h2>ROUND STARTER</h2>

            <h1>${escapeHTML(starter)}</h1>

            <p>
                You are the first player to start the conversation!
            </p>

            <button class="start-btn" id="startDiscussion">
                START CONVERSATION →
            </button>

        </div>
    `;

    document.getElementById("startDiscussion").addEventListener(
        "click",
        function() {

            document.querySelector(".card").innerHTML = `
                <h1>DISCUSSION TIME!</h1>

                <p>
                    Everyone can now discuss and find the imposter.
                </p>

                <p>No other player names will be displayed.</p>

                <button class="start-btn" id="showResults">
                    REVEAL RESULTS
                </button>
            `;

            document.getElementById("showResults").addEventListener(
                "click",
                showResults
            );

        }
    );
}

// PLAY AGAIN - OFFLINE

function playAgain() {
    try {
        players = [...lastGameSettings.players];

        activeGame = createGame(
            players,
            lastGameSettings.imposter_count,
            lastGameSettings.category
        );

        currentPlayerIndex = 0;
        revealedWord = "";
        revealRequest = false;
        isHoldingReveal = false;

        showRevealScreen();

    } catch (error) {
        alert(error.message);
    }
}

// CHANGE PLAYERS

function changePlayers() {
    location.reload();
}

// GAME RESULTS - OFFLINE

function showResults() {
    if (!activeGame) {
        alert("No active game found.");
        return;
    }

    let imposters = activeGame.imposters.map(
        index => activeGame.players[index]
    );

    document.querySelector(".container").innerHTML = `
        <div class="header">
            <div class="logo">IMPOSTER WHO?</div>
            <p>The mystery is solved!</p>
        </div>

        <div class="card results-card">

            <div class="result-icon">✦</div>

            <h1>GAME REVEALED</h1>

            <p class="result-subtitle">
                Here is what really happened...
            </p>

            <div class="result-section imposter-result">

                <span class="result-label">
                    THE IMPOSTER(S)
                </span>

                <h2>
                    ${imposters.map(escapeHTML).join(", ")}
                </h2>

            </div>

            <div class="result-section normal-result">

                <span class="result-label">
                    NORMAL PLAYERS' WORD
                </span>

                <h2>${escapeHTML(activeGame.word)}</h2>

            </div>

            <div class="result-section imposter-word-result">

                <span class="result-label">
                    IMPOSTERS' WORD
                </span>

                <h2>${escapeHTML(activeGame.imposter_word)}</h2>

            </div>

            <button class="start-btn" id="playAgain">
                PLAY AGAIN
            </button>

            <button class="start-btn secondary-btn"
                id="changePlayers">
                CHANGE PLAYERS
            </button>

        </div>
    `;

    document.getElementById("playAgain").addEventListener(
        "click",
        playAgain
    );

    document.getElementById("changePlayers").addEventListener(
        "click",
        changePlayers
    );
}

// INITIAL EVENTS

document.getElementById("addButton").addEventListener(
    "click",
    addPlayer
);

document.getElementById("startButton").addEventListener(
    "click",
    startGame
);

playerInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addPlayer();
    }
});

console.log("IMPOSTER WHO JAVASCRIPT LOADED");
