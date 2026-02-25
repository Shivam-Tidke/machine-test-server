const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());


app.post("/students", async (req, res) => {
  try {
    const { id, name, email, age } = req.body;

    const result = await pool.query(
      "INSERT INTO students(id,name,email,age) VALUES($1,$2,$3,$4) RETURNING *",
      [id, name, email, age]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});


app.get("/students", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    const students = await pool.query(
      "SELECT * FROM students ORDER BY id LIMIT $1 OFFSET $2",
      [limit, offset]
    );

    const total = await pool.query("SELECT COUNT(*) FROM students");

    res.json({
      data: students.rows,
      total: parseInt(total.rows[0].count),
      page,
      limit
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});



app.get("/students/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const student = await pool.query(
      "SELECT * FROM students WHERE id=$1",
      [id]
    );

    if (student.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    const marks = await pool.query(
      "SELECT subject, score FROM marks WHERE student_id=$1",
      [id]
    );

    res.json({
      student: student.rows[0],
      marks: marks.rows
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});



app.put("/students/:id", async (req, res) => {
  try {
    const { name, email, age } = req.body;

    const updated = await pool.query(
      "UPDATE students SET name=$1,email=$2,age=$3 WHERE id=$4 RETURNING *",
      [name, email, age, req.params.id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(updated.rows[0]);

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/marks", async (req, res) => {
  try {
    const { student_id, subject, score } = req.body;

    const result = await pool.query(
      "INSERT INTO marks(student_id, subject, score) VALUES($1,$2,$3) RETURNING *",
      [student_id, subject, score]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});



app.delete("/students/:id", async (req, res) => {
  try {
    const deleted = await pool.query(
      "DELETE FROM students WHERE id=$1 RETURNING *",
      [req.params.id]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Deleted successfully" });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));