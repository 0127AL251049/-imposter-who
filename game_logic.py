
import random
from words import WORD_BANK


def create_game(players, imposter_count, selected_category="All"):

    if len(players) < 3 or len(players) > 15:
        raise ValueError("Players must be between 3 and 15")

    if imposter_count < 1 or imposter_count > min(3, len(players) - 1):
        raise ValueError("Invalid imposter count")

    if selected_category == "All":
        category = random.choice(list(WORD_BANK.keys()))

    else:
        category = next(
            (c for c in WORD_BANK if c.lower() == selected_category.lower()),
            None
        )

        if category is None:
            raise ValueError("Invalid category")

    word = random.choice(WORD_BANK[category])

    all_words = [
        w
        for words in WORD_BANK.values()
        for w in words
        if w.lower() != word.lower()
    ]

    imposter_word = random.choice(all_words)

    imposters = random.sample(
        range(len(players)),
        imposter_count
    )

    game = {
        "players": players,
        "category": category,
        "word": word,
        "imposter_word": imposter_word,
        "imposters": imposters
    }

    return game


def get_player_role(game, player_index):

    if player_index in game["imposters"]:
        return game["imposter_word"]

    return game["word"]
