import { useState, useEffect } from "react";

function TeamStandings() {
  const [standings, setStandings] = useState([]);

  useEffect(() => {
    async function getStandings() {
      try {
        const response = await fetch("/api/standings");

        if (!response.ok) {
          throw new Error("Failed to retrieve standings");
        }

        const data = await response.json();

        for (const team of data) {
          const games = team.wins + team.losses + team.ties;

          team.winPercentage = 0;

          if (games > 0) {
            team.winPercentage = (team.wins + team.ties / 2) / games;
          }
        }

        data.sort((a, b) => b.winPercentage - a.winPercentage);

        setStandings(data);
      } catch (error) {
        console.error("Error fetching standings:", error);
      }
    }

    getStandings();
  }, []);

  return (
    <div className="team-standings">
      <h1>NFL Standings</h1>

      <table className="standings-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Team</th>
            <th>W</th>
            <th>L</th>
            <th>T</th>
            <th>PCT</th>
          </tr>
        </thead>

        <tbody>
          {standings.map((team, index) => (
            <tr key={team.team}>
              <td>{index + 1}</td>
              <td>{team.team}</td>
              <td>{team.wins}</td>
              <td>{team.losses}</td>
              <td>{team.ties}</td>
              <td>{team.winPercentage.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TeamStandings;