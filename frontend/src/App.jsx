import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar";
import PlayerSearch from "./components/PlayerSearch";
import TeamSearch from "./components/TeamSearch";
import TeamStandings from "./components/TeamStandings";
import Register from "./components/Register";
import Login from "./components/Login";
import { useState, useEffect } from "react";
import Favorites from "./components/Favorites";

function App() {
  const [username, setUsername] = useState("");

  useEffect(() => {
    async function getUser() {
      try {
        const response = await fetch("/api/user");

        if (response.ok) {
          const data = await response.json();
          setUsername(data.username);
        }
      } catch (error) {
        console.error("Failed to retrieve user", error);
      }
    }

    getUser();
  }, []);
  return (
    <BrowserRouter>
      <Navbar username={username} setUsername={setUsername} />{" "}
      <Routes>
        <Route
          path="/"
          element={
            <>
              <PlayerSearch />
              <TeamSearch />
            </>
          }
        />
        <Route path="/teams" element={<TeamSearch />} />
        <Route path="/players" element={<PlayerSearch />} />
        <Route path="/standings" element={<TeamStandings />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/login"
          element={<Login setUsername={setUsername} />}
        />{" "}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
