
from flask import Flask, render_template, request, jsonify, send_from_directory, make_response
from game_logic import create_game, get_player_role

app = Flask(__name__)

active_game = None
discussion_timer = 0


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/service-worker.js")
def service_worker():
    response = make_response(
        send_from_directory("static", "service-worker.js")
    )
    response.headers["Service-Worker-Allowed"] = "/"
    response.headers["Cache-Control"] = "no-cache"
    return response


@app.route("/start-game", methods=["POST"])
def start_game():
    global active_game, discussion_timer

    data = request.get_json()

    players = data.get("players", [])
    imposter_count = int(data.get("imposter_count", 1))
    category = data.get("category", "All")
    timer = int(data.get("timer", 0))

    try:
        active_game = create_game(players, imposter_count, category)
        discussion_timer = timer

        return jsonify({
            "success": True,
            "message": "Game created successfully!",
            "player_count": len(players),
            "imposter_count": imposter_count
        })

    except (ValueError, TypeError) as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 400


@app.route("/reveal-player", methods=["POST"])
def reveal_player():

    if active_game is None:
        return jsonify({
            "success": False,
            "message": "Start a game first!"
        }), 400

    data = request.get_json()
    player_index = data.get("player_index")

    if not isinstance(player_index, int):
        return jsonify({
            "success": False,
            "message": "Invalid player!"
        }), 400

    if player_index < 0 or player_index >= len(active_game["players"]):
        return jsonify({
            "success": False,
            "message": "Invalid player!"
        }), 400

    is_imposter = player_index in active_game["imposters"]
    word = get_player_role(active_game, player_index)

    return jsonify({
        "success": True,
        "player": active_game["players"][player_index],
        "word": word,
        "is_imposter": is_imposter
    })


@app.route("/game-results", methods=["GET"])
def game_results():

    if active_game is None:
        return jsonify({
            "success": False,
            "message": "No active game!"
        }), 400

    imposter_names = [
        active_game["players"][i]
        for i in active_game["imposters"]
    ]

    return jsonify({
        "success": True,
        "imposters": imposter_names,
        "word": active_game["word"],
        "imposter_word": active_game["imposter_word"]
    })

if __name__ == "__main__":
    app.run(debug=False)
