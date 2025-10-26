import { PrismaClient } from '@prisma/client';
import express from 'express';

const client = new PrismaClient();
const app = express();

// ✅ Must call express.json() as a function
app.use(express.json());

// 🟢 Get all users
app.get("/users", async (req, res) => {
  try {
    const users = await client.user.findMany();
    if (users.length === 0) {
      return res.status(404).json({ message: "No users found" });
    }
    res.status(200).json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 🟣 Get a single user by ID
app.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await client.user.findUnique({ where: { id } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 🟢 Create a new user
app.post("/users", async (req, res) => {
  try {
    const { firstName, lastName, emailAddress } = req.body;

    if (!firstName || !lastName || !emailAddress) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    const user = await client.user.create({
      data: { firstName, lastName, emailAddress },
    });

    res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 🟠 Update user
app.patch("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, emailAddress } = req.body;

    const existingUser = await client.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUser = await client.user.update({
      where: { id },
      data: { firstName, lastName, emailAddress },
    });

    res.status(200).json({
      message: `User updated successfully (${id})`,
      updatedUser,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 🔴 Delete user
app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const existingUser = await client.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await client.user.delete({ where: { id } });

    res.status(200).json({ message: `User deleted successfully (${id})` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 🚀 Server start
const port = 5000;
app.listen(port, () => {
  console.log(`✅ Server is running on port ${port}...`);
});
