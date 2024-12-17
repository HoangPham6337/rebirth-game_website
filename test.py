import json

# Chemin du fichier JSON contenant les données des jeux
INPUT_FILE = "GamesDATA.json"
OUTPUT_FILE = "Top100Games.txt"

def calculate_weighted_score(game):
    """
    Calcule un score pondéré basé sur total_rating et total_rating_count.
    """
    rating = game.get("total_rating", 0)
    rating_count = game.get("total_rating_count", 0)
    return rating * rating_count if rating and rating_count else 0

def extract_top_100_games(input_file, output_file):
    # Charger les données depuis le fichier JSON
    try:
        with open(input_file, "r", encoding="utf-8") as file:
            games = json.load(file)
    except Exception as e:
        print(f"Erreur lors du chargement du fichier JSON : {e}")
        return

    # Filtrer les jeux ayant un titre et un score valide
    valid_games = [
        game for game in games if "title" in game and game.get("total_rating") is not None
    ]

    # Trier les jeux par score pondéré (décroissant)
    valid_games.sort(key=calculate_weighted_score, reverse=True)

    # Extraire les 100 jeux les plus populaires
    top_100_games = [game["title"] for game in valid_games[:100]]

    # Sauvegarder les noms des jeux dans un fichier texte
    try:
        with open(output_file, "w", encoding="utf-8") as file:
            for title in top_100_games:
                file.write(title + "\n")
        print(f"Les 100 jeux les plus populaires ont été sauvegardés dans {output_file}.")
    except Exception as e:
        print(f"Erreur lors de la sauvegarde des résultats : {e}")

# Exécuter le script
extract_top_100_games(INPUT_FILE, OUTPUT_FILE)
