import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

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
      <Link to="/" className="navbar-logo">
        <img src={logo} alt="The Snap Logo" />
      </Link>
      <Link to="/" className="navbar-logo"></Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/players">Players</Link>
        <Link to="/teams">Teams</Link>
        <Link to="/standings">Standings</Link>
        {username && <Link to="/favorites">Favorites</Link>}
        {username ? (
          <button className="navbar-login" onClick={logoutUser}>
            Logout
          </button>
        ) : (
          <Link to="/login" className="navbar-login">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
