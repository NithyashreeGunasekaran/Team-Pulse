from flask import Flask, render_template, request, jsonify
import sqlite3
import os

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "team.db")


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            available INTEGER NOT NULL DEFAULT 0
                CHECK(available IN (0, 1))
        )
    """)

    count = conn.execute(
        "SELECT COUNT(*) FROM members"
    ).fetchone()[0]

    if count == 0:
        members = [
            ("Arjun Kumar", "Project Manager", 1),
            ("Priya Sharma", "UI/UX Designer", 1),
            ("Rahul Verma", "Frontend Developer", 0),
            ("Ananya Rao", "Backend Developer", 1),
            ("Karthik S", "Data Analyst", 0),
            ("Sneha Reddy", "QA Engineer", 1),
            ("Vikram Raj", "DevOps Engineer", 0),
            ("Meera Nair", "Product Designer", 1)
        ]

        conn.executemany(
            "INSERT INTO members (name, role, available) VALUES (?, ?, ?)",
            members
        )

    conn.commit()
    conn.close()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/members", methods=["GET"])
def get_members():
    conn = get_db()

    members = conn.execute(
        "SELECT * FROM members ORDER BY id"
    ).fetchall()

    conn.close()

    return jsonify([
        {
            "id": member["id"],
            "name": member["name"],
            "role": member["role"],
            "available": bool(member["available"])
        }
        for member in members
    ])


@app.route("/members/<int:member_id>", methods=["PATCH"])
def update_member(member_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict) or type(data.get("available")) is not bool:
        return jsonify({
            "error": "Availability must be true or false"
        }), 400

    conn = get_db()

    try:
        cursor = conn.execute(
            "UPDATE members SET available = ? WHERE id = ?",
            (int(data["available"]), member_id)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "Member not found"}), 404

        member = conn.execute(
            "SELECT * FROM members WHERE id = ?",
            (member_id,)
        ).fetchone()

        conn.commit()

        return jsonify({
            "id": member["id"],
            "name": member["name"],
            "role": member["role"],
            "available": bool(member["available"])
        })

    except sqlite3.Error:
        conn.rollback()

        return jsonify({
            "error": "Database update failed"
        }), 500

    finally:
        conn.close()


init_db()

if __name__ == "__main__":
    app.run(debug=True)