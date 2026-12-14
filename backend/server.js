const Standings = require("./classes/Standings");
const Team = require("./classes/Team");
const Player = require("./classes/Player");
const User = require("./classes/User");
const bcrypt = require("bcryptjs");
const session = require("express-session");

const { MongoClient, ObjectId } = require("mongodb");

const express = require("express");
require("dotenv").config();

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("thesnap");
const users = db.collection("users");

async function connectDatabase() {
  try {
    await client.connect();
    await db.command({ ping: 1 });
    await users.createIndex({ email: 1 }, { unique: true });
    await users.createIndex({ username: 1 }, { unique: true });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 3001;
const app = express();

// start the express server
const startServer = () => {
  app.use(express.json());

  app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
    }),
  );

  app.get("/api/health", (req, res) => {
    res.json({ message: "Backend is ALL GOOD!" });
  });

  app.post("/api/register", async (req, res) => {
    try {
      const { username, email, password } = req.body;

      if (
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
      ) {
        return res.status(400).json({
          error: "All fields are required",
        });
      }

      if (!username.trim() || !email.trim() || !password) {
        return res.status(400).json({
          error: "All fields are required",
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          error: "Password must be at least 6 characters",
        });
      }

      if (bcrypt.truncates(password)) {
        return res.status(400).json({
          error: "Password is too long",
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const user = new User(
        username.trim().toLowerCase(),
        email.trim().toLowerCase(),
        passwordHash,
      );

      await users.insertOne(user);

      res.status(201).json({
        message: "Account created successfully",
        user: user.getUserInfo(),
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          error: "Username or email already exists",
        });
      }

      res.status(500).json({
        error: "Failed to create account",
      });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
      ) {
        return res.status(400).json({
          error: "Username and password are required",
        });
      }

      const user = await users.findOne({
        username: username.trim().toLowerCase(),
      });

      if (!user || bcrypt.truncates(password)) {
        return res.status(401).json({
          error: "Invalid username or password",
        });
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);

      if (!validPassword) {
        return res.status(401).json({
          error: "Invalid username or password",
        });
      }

      req.session.regenerate((error) => {
        if (error) {
          return res.status(500).json({
            error: "Failed to create session",
          });
        }

        req.session.userId = user._id.toString();

        res.json({
          message: "Login successful",
          username: user.username,
        });
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to log in",
      });
    }
  });

  app.get("/api/user", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({
          error: "Not logged in",
        });
      }

      const user = await users.findOne({
        _id: new ObjectId(req.session.userId),
      });

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      res.json({
        username: user.username,
        email: user.email,
        favoritePlayers: user.favoritePlayers,
        favoriteTeams: user.favoriteTeams,
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to retrieve user",
      });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
      if (error) {
        return res.status(500).json({
          error: "Failed to log out",
        });
      }

      res.clearCookie("connect.sid");

      res.json({
        message: "Logout successful",
      });
    });
  });

  app.post("/api/favorite-players", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({
          error: "You must be logged in",
        });
      }

      const { playerId } = req.body || {};

      if (!Number.isSafeInteger(playerId) || playerId <= 0) {
        return res.status(400).json({
          error: "Invalid player ID",
        });
      }

      const result = await users.updateOne(
        { _id: new ObjectId(req.session.userId) },
        { $addToSet: { favoritePlayers: playerId } },
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      res.json({
        message: "Player saved to favorites",
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to save favorite player",
      });
    }
  });

  app.post("/api/favorite-teams", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({
          error: "You must be logged in",
        });
      }

      app.delete("/api/favorite-players/:id", async (req, res) => {
        try {
          if (!req.session.userId) {
            return res.status(401).json({ error: "You must be logged in" });
          }

          const playerId = Number(req.params.id);

          if (!Number.isSafeInteger(playerId) || playerId <= 0) {
            return res.status(400).json({ error: "Invalid player ID" });
          }

          const result = await users.updateOne(
            { _id: new ObjectId(req.session.userId) },
            { $pull: { favoritePlayers: playerId } },
          );

          if (result.matchedCount === 0) {
            return res.status(404).json({ error: "User not found" });
          }

          res.json({ message: "Player removed from favorites" });
        } catch (error) {
          res.status(500).json({ error: "Failed to remove player" });
        }
      });

      app.delete("/api/favorite-teams/:id", async (req, res) => {
        try {
          if (!req.session.userId) {
            return res.status(401).json({ error: "You must be logged in" });
          }

          const teamId = Number(req.params.id);

          if (!Number.isSafeInteger(teamId) || teamId <= 0) {
            return res.status(400).json({ error: "Invalid team ID" });
          }

          const result = await users.updateOne(
            { _id: new ObjectId(req.session.userId) },
            { $pull: { favoriteTeams: teamId } },
          );

          if (result.matchedCount === 0) {
            return res.status(404).json({ error: "User not found" });
          }

          res.json({ message: "Team removed from favorites" });
        } catch (error) {
          res.status(500).json({ error: "Failed to remove team" });
        }
      });

      const { teamId } = req.body || {};

      if (!Number.isSafeInteger(teamId) || teamId <= 0) {
        return res.status(400).json({
          error: "Invalid team ID",
        });
      }

      const result = await users.updateOne(
        { _id: new ObjectId(req.session.userId) },
        { $addToSet: { favoriteTeams: teamId } },
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      res.json({
        message: "Team saved to favorites",
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to save favorite team",
      });
    }
  });

  app.get("/api/standings", async (req, res) => {
    try {
      const response = await fetch(
        "https://site.api.espn.com/apis/v2/sports/football/nfl/standings?season=2026",
      );

      if (!response.ok) {
        return res.status(response.status).json({
          error: "Failed to retrieve NFL standings",
        });
      }

      const data = await response.json();
      const standings = [];

      for (const conference of data.children) {
        for (const entry of conference.standings.entries) {
          let wins;
          let losses;
          let ties;
          let rank;

          for (const stat of entry.stats) {
            if (stat.name === "wins") {
              wins = stat.value;
            } else if (stat.name === "losses") {
              losses = stat.value;
            } else if (stat.name === "ties") {
              ties = stat.value;
            } else if (stat.name === "playoffSeed") {
              rank = stat.value;
            }
          }

          const standing = new Standings(
            entry.team.displayName,
            wins,
            losses,
            ties,
            rank,
          );

          standings.push(standing.getStandingsInfo());
        }
      }

      res.json(standings);
    } catch (error) {
      console.error("ESPN standings error:", error);

      res.status(500).json({
        error: "Something went wrong",
      });
    }
  });

  app.get("/api/teams", async (req, res) => {
    try {
      const response = await fetch(
        "https://api.sportsdata.io/api/nfl/fantasy/json/Teams",
        {
          headers: {
            "Ocp-Apim-Subscription-Key": process.env.SPORTS_DATA_API_KEY,
          },
        },
      );

      if (!response.ok) {
        return res.status(response.status).json({
          error: "Failed to retrieve NFL teams",
        });
      }

      const teamsData = await response.json();

      const teams = teamsData.map((team) => {
        const nflTeam = new Team(team.TeamID, team.FullName, team.Division);

        return nflTeam.getTeamInfo();
      });

      res.json(teams);
    } catch (error) {
      res.status(500).json({
        error: "Something went wrong",
      });
    }
  });

  app.get("/api/players", async (req, res) => {
    try {
      const response = await fetch(
        "https://api.sportsdata.io/api/nfl/fantasy/json/Players",
        {
          headers: {
            "Ocp-Apim-Subscription-Key": process.env.SPORTS_DATA_API_KEY,
          },
        },
      );

      if (!response.ok) {
        return res.status(response.status).json({
          error: "Failed to retrieve NFL players",
        });
      }

      const playersData = await response.json();

      const players = playersData.map((player) => {
        const nflPlayer = new Player(
          player.PlayerID,
          `${player.FirstName} ${player.LastName}`,
          player.Team,
          player.Position,
        );

        return nflPlayer.getPlayerInfo();
      });

      res.json(players);
    } catch (error) {
      res.status(500).json({
        error: "Something went wrong",
      });
    }
  });

  app.get("/api/player-stats", async (req, res) => {
    try {
      const response = await fetch(
        "https://api.sportsdata.io/api/nfl/fantasy/json/PlayerSeasonStats/2025",
        {
          headers: {
            "Ocp-Apim-Subscription-Key": process.env.SPORTS_DATA_API_KEY,
          },
        },
      );

      if (!response.ok) {
        console.log("SportsDataIO Status:", response.status);
        console.log("SportsDataIO Error:", await response.text());

        return res.status(response.status).json({
          error: "Failed to retrieve NFL player stats",
        });
      }
      const stats = await response.json();
      res.json(stats);
    } catch (error) {
      res.status(500).json({
        error: "Something went wrong",
      });
    }
  });

  app.get("/api/player-headshot", async (req, res) => {
    const { name, team } = req.query;

    if (!name || !team) {
      return res.status(400).json({ photoUrl: null });
    }

    const teamAliases = {
      JAC: "jax",
      LA: "lar",
      WSH: "wsh",
    };

    const espnTeam = teamAliases[team.toUpperCase()] || team.toLowerCase();

    try {
      const response = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${espnTeam}/roster`,
      );

      if (!response.ok) {
        throw new Error("ESPN roster request failed");
      }

      const data = await response.json();

      const athletes = [];

      for (const group of data.athletes || []) {
        if (group.items) {
          for (const player of group.items) {
            athletes.push(player);
          }
        } else {
          athletes.push(group);
        }
      }

      const player = athletes.find(
        (athlete) =>
          athlete.displayName?.toLowerCase() === name.trim().toLowerCase(),
      );

      res.json({
        photoUrl: player?.headshot?.href || null,
      });
    } catch (error) {
      console.error("ESPN headshot error", error);
      res.status(502).json({ photoUrl: null });
    }
  });

  app.get("/api/team-logo", async (req, res) => {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({ logoUrl: null });
    }

    try {
      const response = await fetch(
        "https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams",
      );

      if (!response.ok) {
        throw new Error("Failed to retrieve team logos");
      }

      const data = await response.json();
      const teams = data.sports?.[0]?.leagues?.[0]?.teams || [];

      const team = teams.find(
        (item) =>
          item.team.displayName.toLowerCase() === name.trim().toLowerCase(),
      );

      res.json({
        logoUrl: team?.team?.logos?.[0]?.href || null,
      });
    } catch (error) {
      console.error("Error fetching team logo:", error);
      res.status(502).json({ logoUrl: null });
    }
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`http://localhost:${PORT}/api/health`);
  });
};

connectDatabase()
  .then(startServer)
  .catch((error) => {
    console.error("Failed to connect to the database:", error);
    process.exit(1);
  });
