import { useState, useEffect } from "react";

function Favorites() {
  const [favoritePlayers, setFavoritePlayers] = useState([]);
  const [favoriteTeams, setFavoriteTeams] = useState([]);
  const [message, setMessage] = useState("Loading favorites...");

  useEffect(() => {
    async function getFavorites() {
      try {
        const userResponse = await fetch("/api/user");

        if (!userResponse.ok) {
          setMessage("Unable to retrieve user. Please log in.");
          return;
        }

        const user = await userResponse.json();

        const playersResponse = await fetch("/api/players");
        const teamsResponse = await fetch("/api/teams");

        if (!playersResponse.ok || !teamsResponse.ok) {
          throw new Error("Failed to retrieve favorites");
        }

        const players = await playersResponse.json();
        const teams = await teamsResponse.json();

        setFavoritePlayers(
          players.filter((player) =>
            user.favoritePlayers.includes(Number(player.id)),
          ),
        );

        setFavoriteTeams(
          teams.filter((team) => user.favoriteTeams.includes(Number(team.id))),
        );

        setMessage("");
      } catch (error) {
        setMessage("Failed to retrieve favorites");
      }
    }

    getFavorites();
  }, []);

  async function removeFavoritePlayer(id) {
    try {
      const response = await fetch(`/api/favorite-players/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setFavoritePlayers((players) =>
          players.filter((player) => player.id !== id),
        );
      } else {
        alert("Failed to remove player");
      }
    } catch (error) {
      alert("Something went wrong");
    }
  }

  async function removeFavoriteTeam(id) {
    try {
      const response = await fetch(`/api/favorite-teams/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setFavoriteTeams((teams) => teams.filter((team) => team.id !== id));
      } else {
        alert("Failed to remove team");
      }
    } catch (error) {
      alert("Something went wrong");
    }
  }

  return (
    <div className="favorites">
      <h1>Favorites List</h1>

      {message ? (
        <p>{message}</p>
      ) : (
        <>
          <h3>Favorite Players</h3>

          {favoritePlayers.length === 0 && <p>No favorite players saved.</p>}

          {favoritePlayers.map((player) => (
            <div className="favorite-card" key={player.id}>
              <h3>{player.name}</h3>
              <button
                className="remove-button"
                onClick={() => removeFavoritePlayer(player.id)}
              >
                Remove
              </button>
            </div>
          ))}

          <h3>Favorite Teams</h3>

          {favoriteTeams.length === 0 && <p>No favorite teams saved.</p>}

          {favoriteTeams.map((team) => (
            <div className="favorite-card" key={team.id}>
              <h3>{team.name}</h3>
              <button
                className="remove-button"
                onClick={() => removeFavoriteTeam(team.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default Favorites;
