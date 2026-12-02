import { Link } from "react-router-dom";

function Navbar({ username, setUsername }) {
  async function logoutUser() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      if (response.ok) {
        setUsername("");
      }
    } catch (error) {
      console.error("Failed to log out", error);
    }
  }
  return (
    <nav className="navbar">
      <Link href="/" className="navbar-logo">
        THE SNAP
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/players">Players</Link>
        <Link to="/teams">Teams</Link>
        <Link to="/standings">Standings</Link>
        {username ? (
          <button onClick={logoutUser}>Logout</button>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;