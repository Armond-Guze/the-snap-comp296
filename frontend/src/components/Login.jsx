import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login({ setUsername: setLoggedInUsername }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function loginUser(event) {
    event.preventDefault();

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setLoggedInUsername(data.username);
        navigate("/");
      } else {
        setMessage(data.error);
      }
    } catch (error) {
      setMessage("Something went wrong");
    }
  }

  return (
    <div className="login">
      <h1>Login</h1>

      <form onSubmit={loginUser}>
        <input
          type="text"
          placeholder="Username"
          aria-label="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit">Login</button>
      </form>

      <p>{message}</p>

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}

export default Login;
