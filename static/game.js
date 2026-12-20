
function createGame(players, imposterCount, selectedCategory = "All") {

    if (players.length < 3 || players.length > 15) {
        throw new Error("Players must be between 3 and 15");
    }

    if (
        imposterCount < 1 ||
        imposterCount > Math.min(3, players.length - 1)
    ) {
        throw new Error("Invalid imposter count");
    }

    const categories = Object.keys(window.WORD_BANK);

    let category;

    if (selectedCategory === "All") {
        category = categories[
            Math.floor(Math.random() * categories.length)
        ];
    } else {
        category = categories.find(
            c => c.toLowerCase() === selectedCategory.toLowerCase()
        );

        if (!category) {
            throw new Error("Invalid category");
        }
    }

    const wordList = window.WORD_BANK[category];

    const word = wordList[
        Math.floor(Math.random() * wordList.length)
    ];

    const allWords = categories.flatMap(
        c => window.WORD_BANK[c]
    ).filter(w => w.toLowerCase() !== word.toLowerCase());

    const imposterWord = allWords[
        Math.floor(Math.random() * allWords.length)
    ];

    const imposters = [];

    while (imposters.length < imposterCount) {
        const index = Math.floor(Math.random() * players.length);

        if (!imposters.includes(index)) {
            imposters.push(index);
        }
    }

    return {
        players: [...players],
        category: category,
        word: word,
        imposter_word: imposterWord,
        imposters: imposters
    };
}

function getPlayerRole(game, playerIndex) {

    if (game.imposters.includes(playerIndex)) {
        return game.imposter_word;
    }

    return game.word;
}
