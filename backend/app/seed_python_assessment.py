"""Seed the final graded quiz assessment for Python Programming Mastery: Zero to OOP.

Unlocks once a student reaches 100% lesson completion; passing (>= 70%)
automatically issues the verified Orynez Learn certificate.

Idempotent: matched by (course_id, title). Re-running updates metadata and
recreates questions only when --reset-questions is passed.

Usage:
    backend\\.venv\\Scripts\\python.exe -m app.seed_python_assessment
"""
import argparse
import sys

from .db import conn_ctx

COURSE_TITLE = "Python Programming Mastery: Zero to OOP"
ASSESSMENT_TITLE = "Python Programming Mastery — Final Assessment"
ASSESSMENT_DESC = (
    "Complete all 69 lessons to unlock this final exam. Score at least 70% "
    "(14 out of 20 questions) within 30 minutes to earn your verified "
    "Orynez Learn certificate. You have up to 3 attempts."
)
PASSING_PERCENT = 70
TIME_LIMIT_MINUTES = 30
MAX_ATTEMPTS = 3

# 20 comprehensive MCQs covering all 10 chapters:
# (question_text, [options], correct_index)
QUESTIONS = [
    # Ch 2: Getting started & IDLE
    (
        "Which built-in Python environment is included with standard Python installations for writing and testing scripts?",
        ["IDLE", "Node REPL", "Gradle", "PowerShell ISE"],
        0,
    ),
    (
        "Which file extension is used for Python source code scripts?",
        [".pt", ".py", ".python", ".pyx"],
        1,
    ),
    # Ch 3: Variables
    (
        "What does the following code print?\nx = 5\ny = 3\nz = x + y\nx = z\nprint(x)",
        ["5", "3", "8", "Error"],
        2,
    ),
    (
        "Which of the following is a valid Python variable name?",
        ["2nd_score", "user-name", "total_score", "class"],
        2,
    ),
    # Ch 4: Numbers
    (
        "What is the output of 17 % 5 in Python?",
        ["3", "2", "3.4", "0"],
        1,
    ),
    (
        "What is the value of (2 + 3) * 4 ** 2?",
        ["80", "50", "400", "34"],
        0,
    ),
    (
        "Which standard library module provides functions like math.floor() and math.sqrt()?",
        ["numbers", "calc", "math", "random"],
        2,
    ),
    # Ch 5: Strings & slicing
    (
        "Given word = \"antidisestablishmentarianism\", which slice extracts \"establishment\"?",
        ["word[7:20]", "word[7:19]", "word[8:20]", "word[6:19]"],
        0,
    ),
    (
        "What does the string method \"hello world\".strip() primarily remove?",
        ["All spaces inside the string", "Leading and trailing whitespace", "Vowels from the string", "Punctuation characters"],
        1,
    ),
    (
        "What is the result of \"Name: {}\".format(\"Aarav\")?",
        ["Name: {}", "Name: Aarav", "Error", "Aarav: Name"],
        1,
    ),
    # Ch 6: Logic & conditionals
    (
        "Which expression evaluates to True?",
        ["(5 > 10) and (3 < 4)", "not (4 == 4)", "(5 > 10) or (3 < 4)", "(2 != 2) or (7 < 3)"],
        2,
    ),
    (
        "In Python, which keyword handles an additional condition after an if statement?",
        ["elseif", "else if", "elif", "when"],
        2,
    ),
    # Ch 7: Data structures
    (
        "Which Python collection is ordered, immutable (cannot be modified in place), and written with parentheses?",
        ["List", "Dictionary", "Set", "Tuple"],
        3,
    ),
    (
        "How do you access the value associated with the key \"age\" in a dictionary named user?",
        ["user.age()", "user[\"age\"]", "user(age)", "user->age"],
        1,
    ),
    (
        "Which method adds a single element to the end of a Python list?",
        ["add()", "push()", "append()", "insert_end()"],
        2,
    ),
    # Ch 8: Loops & comprehensions
    (
        "Which list comprehension produces [0, 4, 16]?",
        ["[x * 2 for x in [0, 2, 4]]", "[x ** 2 for x in [0, 2, 4]]", "[x + 2 for x in range(3)]", "[x ** 2 if x in [0, 2, 4]]"],
        1,
    ),
    (
        "When is a while loop generally preferred over a for loop?",
        ["When iterating over a fixed list", "When looping until a dynamic condition becomes False", "When defining a dictionary", "When sorting numbers"],
        1,
    ),
    # Ch 9: Functions
    (
        "What keyword sends a computed value back from a function to its caller?",
        ["send", "yield_back", "return", "output"],
        2,
    ),
    (
        "In a Python function definition, what does **kwargs capture?",
        ["Extra positional arguments as a tuple", "Extra keyword arguments as a dictionary", "Only numeric arguments", "Global variables inside the module"],
        1,
    ),
    # Ch 10: OOP
    (
        "Inside a Python class, which special method runs automatically when a new object is created?",
        ["__start__", "__create__", "__init__", "__newobj__"],
        2,
    ),
]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset-questions", action="store_true")
    args = parser.parse_args()

    with conn_ctx() as conn:
        course = conn.execute("SELECT id, title FROM courses WHERE title=%s", (COURSE_TITLE,)).fetchone()
        if not course:
            print(f"ERROR: Course not found: {COURSE_TITLE}", file=sys.stderr)
            sys.exit(1)
        course_id = course["id"]

        admin_row = conn.execute(
            "SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id=u.id "
            "JOIN roles r ON r.id=ur.role_id WHERE r.name='SUPER_ADMIN' ORDER BY u.created_at LIMIT 1"
        ).fetchone()
        created_by = admin_row["id"] if admin_row else None

        existing = conn.execute(
            "SELECT id FROM assessments WHERE course_id=%s AND title=%s",
            (course_id, ASSESSMENT_TITLE),
        ).fetchone()
        if existing:
            aid = existing["id"]
            conn.execute(
                "UPDATE assessments SET description=%s, passing_percent=%s, "
                "time_limit_minutes=%s, max_attempts=%s, is_published=TRUE, updated_at=now() "
                "WHERE id=%s",
                (ASSESSMENT_DESC, PASSING_PERCENT, TIME_LIMIT_MINUTES, MAX_ATTEMPTS, aid),
            )
            print(f"Updated assessment: {aid}")
        else:
            aid = conn.execute(
                "INSERT INTO assessments (course_id, title, description, passing_percent, "
                "time_limit_minutes, max_attempts, is_published, created_by) "
                "VALUES (%s,%s,%s,%s,%s,%s,TRUE,%s) RETURNING id",
                (course_id, ASSESSMENT_TITLE, ASSESSMENT_DESC, PASSING_PERCENT,
                 TIME_LIMIT_MINUTES, MAX_ATTEMPTS, created_by),
            ).fetchone()["id"]
            print(f"Created assessment: {aid}")

        q_count = conn.execute(
            "SELECT COUNT(*) c FROM assessment_questions WHERE assessment_id=%s", (aid,)
        ).fetchone()["c"]
        if q_count > 0 and args.reset_questions:
            conn.execute("DELETE FROM assessment_questions WHERE assessment_id=%s", (aid,))
            q_count = 0

        if q_count == 0:
            for q_idx, (q_text, options, correct_idx) in enumerate(QUESTIONS, 1):
                qid = conn.execute(
                    "INSERT INTO assessment_questions (assessment_id, question_text, question_order, points) "
                    "VALUES (%s,%s,%s,1) RETURNING id",
                    (aid, q_text, q_idx),
                ).fetchone()["id"]
                for o_idx, o_text in enumerate(options, 1):
                    conn.execute(
                        "INSERT INTO assessment_options (question_id, option_text, option_order, is_correct) "
                        "VALUES (%s,%s,%s,%s)",
                        (qid, o_text, o_idx, (o_idx - 1) == correct_idx),
                    )
            print(f"Seeded {len(QUESTIONS)} questions ({len(QUESTIONS) * 4} options).")
        else:
            print(f"Assessment already has {q_count} questions (use --reset-questions to replace).")


if __name__ == "__main__":
    main()
