import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Home() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function searchPlayer(event) {
    event.preventDefault();

    if (search.trim()) {
      navigate(`/players?search=${encodeURIComponent(search.trim())}`);
    }
  }

  return (
    <div className="homepage">
      <h1 className="home-title">Search NFL Players</h1>

      <form className="home-search" onSubmit={searchPlayer}>
        <input
          type="text"
          placeholder="Search for a player"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div className="home-cards">
        <Link to="/teams" className="home-card">
          Teams
        </Link>

        <Link to="/standings" className="home-card">
          Standings
        </Link>
      </div>
    </div>
  );
}

export default Home;
