import { useState } from "react";
import { Link } from "react-router-dom";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function registerUser(event) {
    event.preventDefault();

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setUsername("");
        setEmail("");
        setPassword("");
      } else {
        setMessage(data.error);
      }
    } catch (error) {
      setMessage("Something went wrong registering");
    }
  }

  return (
    <div className="register">
      <h2>Create Account</h2>
      <form onSubmit={registerUser}>
        <input
          type="text"
          placeholder="Username"
          aria-label="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          aria-label="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={6}
          required
        />

        <button type="submit">Register</button>
      </form>
      <p>{message}</p>
      <p>
        Already have an account ? <Link to="/login">Login</Link>
      </p>{" "}
    </div>
  );
}

export default Register;