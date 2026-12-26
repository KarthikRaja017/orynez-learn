"""Import the primary Python Programming course from the shared Google Drive folder.

Reads all videos & exercise/quiz files directly from Drive using the backend's
service-account credentials (never embeds or leaks private keys), removes the
legacy Python course row (if present and explicitly requested via --replace-old),
and builds a clean 10-chapter, 69-lesson course with exact Drive video
durations, polished titles/descriptions, learning objectives, embedded coding
challenges, and quiz links.

Usage (from project root):
    backend\\.venv\\Scripts\\python.exe -m app.import_python_drive_course --dry-run
    backend\\.venv\\Scripts\\python.exe -m app.import_python_drive_course --replace-old
"""
import argparse
import json
import sys
import urllib.parse
import urllib.request

from .db import conn_ctx
from .drive import get_drive_access_token

FOLDER_ID = "1tZNWngcZnqp6-jH5RESeUDcC9bnKw8qi"
OLD_COURSE_TITLES = (
    "Python Programming — Complete Beginner Course",
    "Python Programming - Complete Beginner Course",
)

COURSE_META = {
    "title": "Python Programming Mastery: Zero to OOP",
    "subtitle": (
        "Master Python from installation to object-oriented programming through "
        "69 HD lessons, 11 hands-on projects, coding challenges, and quizzes."
    ),
    "description": (
        "A complete, project-first Python curriculum designed to take you from "
        "zero coding experience to building real object-oriented programs. "
        "Start by installing Python and touring IDLE, then progress step by step "
        "through variables, numbers, strings, logic and conditional flow, data "
        "structures, loops, functions, and object-oriented programming. Every "
        "module blends clear concept lessons with guided mini-projects — "
        "including a Health Potion calculator, Email Slicer, Security System, "
        "Cinema Simulator, Pig Latin Translator, Tic-Tac-Toe game, and your own "
        "virtual Bank — backed by built-in coding exercises and a logical "
        "operators quiz."
    ),
    "thumbnail_url": "/course_covers/python-programming.svg",
    "banner_url": "/course_covers/python-programming.svg",
    "instructor_name": "Orynez Learn",
    "instructor_bio": (
        "Orynez Learn builds practical, project-driven software education "
        "courses crafted by the Orynez engineering team."
    ),
    "difficulty": "Beginner",
    "category_name": "Programming",
    "learning_objectives": [
        "Install Python and confidently write, run, and debug scripts in IDLE",
        "Work fluently with variables, integers, floats, strings, and formatting",
        "Control program flow using booleans, comparisons, logical operators, and conditionals",
        "Organize and manipulate data with lists, tuples, and dictionaries",
        "Automate repetitive tasks using while loops, for loops, and list comprehensions",
        "Write modular functions with scope, keyword arguments, *args, and **kwargs",
        "Design reusable software with classes, objects, and inheritance (OOP)",
    ],
    "prerequisites": [
        "A laptop or desktop computer (Windows, macOS, or Linux)",
        "No prior programming experience required",
    ],
    "what_you_will_learn": [
        "Core Python syntax and program structure from scratch",
        "Arithmetic, operator precedence, and the Python math module",
        "String slicing, formatting, and essential string methods",
        "Booleans, conditionals, and logical operators (and, or, not)",
        "Lists, tuples, dictionaries, and building mini-databases",
        "While/for loops and Pythonic list comprehensions",
        "Functions, variable scope, default parameters, and packing/unpacking",
        "11 guided hands-on Python projects including Tic-Tac-Toe and OOP Bank",
    ],
    "status": "Published",
    "visibility": "public",
    "certificate_enabled": True,
    "certificate_min_completion_percent": 100,
}

# Explicit chapter blueprint mapping every Drive file ID in exact teaching order
# (resolves the 44-Section-Review vs 44-Section-Overview ordering cleanly).
CHAPTER_BLUEPRINT = [
    {
        "number": 1,
        "title": "Course Introduction",
        "description": "Get oriented with the course roadmap, project structure, and how to get the most out of every lesson.",
        "objectives": ["Understand the full 10-chapter learning roadmap"],
        "episodes": [
            ("1jRt_eQlnPtZdQq6fkINcvVGv4mOSRjXm", "Course Structure & Learning Roadmap", True),
        ],
    },
    {
        "number": 2,
        "title": "Installing Python & Getting Started",
        "description": "Install Python on Windows or Linux and take a guided tour of IDLE, your interactive Python development environment.",
        "objectives": ["Install Python cleanly", "Run commands and scripts in IDLE"],
        "episodes": [
            ("1rrG2hgeZSiN58BFlLadlGDW4jcHJy9L7", "Installing Python on Windows", True),
            ("1P1rpm6hfdfi1cnzwXrAEnDB9c4EOENx0", "Installing Python on Linux", False),
            ("1n07XHqpGt2Wb7TGyIXKJ00A9AfUi7SEw", "Meeting IDLE: Tour of the Python Environment", False),
        ],
    },
    {
        "number": 3,
        "title": "Variables",
        "description": "Learn how Python stores, names, updates, and reuses data in memory using variables and scripts.",
        "objectives": ["Create and update variables", "Write and run your first Python script"],
        "episodes": [
            ("1UV5qeOqQd6icxf3n0M6we00ZeO7dlv9T", "Section Overview: Variables", False),
            ("1966yVX98Fi36ZkC5novIDuv8vgkhn8kq", "What Is a Variable?", False),
            ("1QHYsJPS8GOQen8yBEqDDEYpP9xoSwULW", "Updating Our Script", False),
            ("1cA8J7m3LwitCeZxxR8JYTFrzZOXE35on", "Section Review: Variables & Coding Challenge", False),
        ],
    },
    {
        "number": 4,
        "title": "Numbers in Python",
        "description": "Master arithmetic operations, floats, modulo, operator precedence, the math module, and build a Health Potion project.",
        "objectives": ["Perform arithmetic with ints and floats", "Apply BODMAS/brackets", "Use Python's math module"],
        "episodes": [
            ("1EHnmiZO1v6jvXxWrpZ_muDrrr_qH09oX", "Section Overview: Numbers", False),
            ("12xR4bmzh5l-wwu0DTqaBH6sXgaiPAppX", "Basic Arithmetic, Floats & Modulo", False),
            ("1ULDY2To_2lYNaesgRjDWlI4zY4u-zRK6", "Ordering Operations Using Brackets", False),
            ("1KsEDwHS7L7uziZv2_xbJGBoAXQuuK2qL", "Project 1: Crafting a Health Potion (Part 1)", False),
            ("1u-M7IwmwZ66IG6VX9DYOhsy1PiHQ2zFQ", "Project 1: Crafting a Health Potion (Part 2)", False),
            ("12wGD83yoob22SxsSMuVkFT0N0F2qymb4", "Fun with the Python Math Module (Optional)", False),
            ("1KLTI37ZZgrDLsX6sRBurXL-xVZB8CdKZ", "Section Review: Numbers", False),
        ],
    },
    {
        "number": 5,
        "title": "Strings — Handling Text",
        "description": "Work with text, user input, string formatting, built-in string methods, slicing, and build two projects: Hello You and Email Slicer.",
        "objectives": ["Collect and format user input", "Apply string methods and slicing"],
        "episodes": [
            ("1qCGTVaU4klgQi1QmLz9vTUS7MHMBm_1-", "Section Overview: Strings", False),
            ("1GTg2T7IONBR9AxEy0zr6IZ83_HyFKxe1", "Hello World!", False),
            ("1fWm1_LRFguasUE8r3hAGafgIyh-CVvb_", "Project 2: Hello You — Overview", False),
            ("15dvqxmj_xAJ__NpUCfW0KZOzsbJiLkOV", "Project 2: Hello You — Collecting Data", False),
            ("1L7gJDpAUw6X2bvWTOasUsO7UB_pTs741", "Project 2: Hello You — String Formatting", False),
            ("1hQxwZ74o1RjugiLHft0Z1o1fibWG5lOa", "Cool String Methods (Part 1)", False),
            ("1sltztC5P8HwTsKoxwi-tcDyg3JL60_VD", "Cool String Methods (Part 2)", False),
            ("1UT4uTEiMuHq8kMt-l2XN2_pAgmeSM28Z", "Project 3: Email Slicer — What Are Slices?", False),
            ("12CaWtJOSJAVh8TmgEafQuZ1eDOHXmVmB", "Project 3: Email Slicer — Automated Slices", False),
            ("1eajySisiYZurbqs_Y-qxf-1HM2oPlvIu", "Project 3: Email Slicer — Building the Slicer", False),
            ("1Y4gCNhiN81CZaAUnVwHya3XJFxIJV1Ll", "Section Review: Strings & Coding Challenges", False),
        ],
    },
    {
        "number": 6,
        "title": "Logic & Conditional Flow",
        "description": "Make programs smart using booleans, comparison operators, if/elif/else statements, logical operators, and a practice quiz.",
        "objectives": ["Write conditional branches", "Combine conditions with not, and, and or"],
        "episodes": [
            ("1NS3voTPx7pqSv76gTu-LBJWGq6w7tLW8", "Section Overview: Logic & Conditionals", False),
            ("1TlPN5-cqOIwIHukDXPKYhbAT3WNUB2yF", "Booleans & Comparison Operators", False),
            ("1rirfYaaoWyu4fcVobu-2GvRTTrKs76aA", "If Statements", False),
            ("1InR6jv3pVfXwDnUtycEve_cbIqhafBlS", "Logical Operators (Part 1): not & and", False),
            ("1QUZzSSkSbfLYXF_du0xj0lnUwskhgV7f", "Logical Operators (Part 2): or Operator", False),
            ("1R-Oz_cioAtfQ3NPt2h6AyLQFyosuJwq7", "Section Review: Logic & Practice Quiz", False),
        ],
    },
    {
        "number": 7,
        "title": "Data Structures",
        "description": "Organize complex data with lists, tuples, and dictionaries while building Travis the Security System and a Cinema Simulator.",
        "objectives": ["Store and modify collections in lists", "Use immutable tuples and key-value dictionaries"],
        "episodes": [
            ("10HqvLmVTKXnvD3BKyEFZoMxZcgezkCqW", "Section Overview: Data Structures", False),
            ("1GGEisWIewA4Yt03Lqd0oGcahBrFlQH2l", "What Are Lists?", False),
            ("1y7NhwS_vqpgKegJ3sH1UhBIXvoVPao_8", "Project 4: Travis Security System (Part 1)", False),
            ("1g2mhdHLzZ9faTp-DHGHxkBEFpxBEq2Mg", "Project 4: Travis Security System (Part 2)", False),
            ("1-vBjEoVWUfFQ0QVy5oFiWeJuQ6C6k2yo", "Project 4: Travis Security System (Part 3)", False),
            ("1quwPbgHJieJ4cZKII7x6oZydfYFGUD0F", "More Ways to Add Items to Lists", False),
            ("1odQ-e1wwb5frz-yUyx93rftcRl9h-gcF", "Tuples", False),
            ("1Xp8iLUjWpoaIrr9PaosKA5-Y9LV8B1nl", "Dictionaries (Part 1): Introduction", False),
            ("1PWu0w9mVRWR9g_diLpvsBEnC6NLJGIZ-", "Dictionaries (Part 2): Mini Database", False),
            ("1UQ1elWocNtpLK73zdKc-sDYBDNuhEVVS", "Project 5: Cinema Simulator", False),
            ("1PNvfKZrm_QDLlLa8_TN_T9u56x35bUeQ", "Section Review: Data Structures", False),
        ],
    },
    {
        "number": 8,
        "title": "Loops & Iteration",
        "description": "Repeat logic effortlessly with while loops, for loops, and list comprehensions across two fun simulator/translator projects.",
        "objectives": ["Control iteration with while and for loops", "Write concise list comprehensions"],
        "episodes": [
            ("1Vdmi9UH-8U1gtHHiLmtLaNT0kPzLsz4a", "Section Overview: Loops", False),
            ("15mnlSTkaGWF38DVFM5xLjSMLasxELIyU", "While Loops", False),
            ("1x8jS5x5AJmLo1jeqbCqCLA-SRhX78CPq", "Project 6: Baby Conversation Simulator", False),
            ("1cgs2aSDstlxyMpioutDWNjKwaxEOlP06", "For Loops (Part 1)", False),
            ("1elHsbQ9BmDv4UPfOLdXc7TTYZ7Ge4OR8", "For Loops (Part 2)", False),
            ("1wah-0XVBRyXhfPFCmNBB-wT3IYTe250_", "List Comprehensions", False),
            ("12LWiAJLPBcWrjUrgtIsuB2M0IBr4kRaY", "Project 7: Pig Latin Translator (Part 1)", False),
            ("1VApXzvNUT8HmDDwceFznIEJDM9SShl_R", "Project 7: Pig Latin Translator (Part 2)", False),
            ("1ZIyq8Ve9PtrZtbkbdqTJw5-ZXKRlKm3M", "Section Review: Loops", False),
        ],
    },
    {
        "number": 9,
        "title": "Functions",
        "description": "Build reusable, maintainable code with functions, variable scope, keyword/default arguments, *args/**kwargs, and Tic-Tac-Toe.",
        "objectives": ["Define and call parameterized functions", "Manage scope and argument unpacking"],
        "episodes": [
            ("1CvNANOGIS-mcY_bg1OKlkwDEa9MXFCkC", "Section Overview: Functions", False),
            ("1NtmyGQVL4DGguBMlbqfn55cWrRj4NT5j", "What Are Functions?", False),
            ("1ezINMYUOzlwikA5wXYI3v0YPCEjt6_aL", "Variable Scope (Part 1)", False),
            ("1G5VYAqRxlYSO2dslkCJ9FqZzdnsJHD-G", "Variable Scope (Part 2)", False),
            ("1ujeiDgPIF9rsPUzy_sNByQZlVc-2kP7m", "Keyword Arguments & Default Parameters", False),
            ("12DguXwkzPyl9E0uw1poE6bWAPYc_SXi8", "Packing & Unpacking with *args and **kwargs", False),
            ("15szieIcNvHr67t5g8TM3MkiMEcFd49FQ", "Project 8: Tic-Tac-Toe Game (Part 1)", False),
            ("1uFRMnVbBgoug_vG2SaxQYTO0XO9DsXou", "Project 8: Tic-Tac-Toe Game (Part 2)", False),
            ("1J80aHrt_ybBMoEIKdp402DEOODqpHSsR", "Section Review: Functions & Coding Challenge", False),
        ],
    },
    {
        "number": 10,
        "title": "Object-Oriented Programming (OOP)",
        "description": "Think like a software engineer by designing custom classes, objects, and inheritance hierarchies across three capstone projects.",
        "objectives": ["Model real-world systems with classes and objects", "Reuse behavior with OOP inheritance"],
        "episodes": [
            ("1Xf2M3GJgjkoF1bZ3r0f85dyIVxic3A94", "Section Overview: Object-Oriented Programming", False),
            ("1J-hF8qxPTquKKiQXEICEaiCeoxZYRo7i", "Objects & Classes: What Are They?", False),
            ("1-AhkCe2aoqspI5NLdlfqqOIqHpdZzd5s", "Project 9: Make Your Own Coin (Part 1)", False),
            ("1W9vHMRR0DFMNLF0CwDVC20OhHoyjp6qY", "Project 9: Make Your Own Coin (Part 2)", False),
            ("1FFD0bhVGVxfadgu03qumG3MIEoA4YwQ8", "Project 10: Make All the Coins (Part 1)", False),
            ("1xarGXeCvohvFQqzLj4JZjhTNoJpOSflM", "Project 10: Make All the Coins (Part 2)", False),
            ("1oeuYGFBA08kUE3XIyJz1z2Gl7PEEP-gr", "Project 11: Make Your Own Bank", False),
            ("1WiszGTZXIjkHQG7csYGtVP3snp3omGXY", "Course Wrap-Up & Section Review", False),
        ],
    },
]

# Chapter review coding challenges & quiz links (mapped by episode Drive ID)
LESSON_EXTRAS = {
    "1cA8J7m3LwitCeZxxR8JYTFrzZOXE35on": {
        "description": (
            "Wrap up the Variables chapter and test your understanding with the "
            "coding challenge below.\n\n"
            "Exercise — Overwriting Variables:\n"
            "1. Create a variable called x and set it equal to any number.\n"
            "2. Create a variable called y and set it equal to any number.\n"
            "3. Create a variable called z and set it equal to x + y.\n"
            "4. Overwrite the value of x with the value of z.\n"
            "5. Print x to the screen using print()."
        ),
        "resources": [],
    },
    "1Y4gCNhiN81CZaAUnVwHya3XJFxIJV1Ll": {
        "description": (
            "Review everything covered in Strings and practise with three guided "
            "coding challenges.\n\n"
            "Exercise 1 — How old are you?\n"
            "Create start = \"I am \", age = <your age number>, end = \" years old\". "
            "Use format() to build \"I am 15 years old\" and print it.\n\n"
            "Exercise 2 — Tell us about yourself!\n"
            "Create name and age variables, then use format() to print: "
            "\"My name is Sarah and I am 46 years old\".\n\n"
            "Exercise 3 — Slicer Exercise:\n"
            "Given word = \"antidisestablishmentarianism\", use a string slice to "
            "extract \"establishment\" into a variable called answer."
        ),
        "resources": [],
    },
    "1R-Oz_cioAtfQ3NPt2h6AyLQFyosuJwq7": {
        "description": (
            "Review booleans, comparison operators, if statements, and logical "
            "operators. Open the Logical Operators Quiz from the Resources tab "
            "to test your understanding."
        ),
        "resources": [
            {"title": "Logical Operators Quiz (Google Form)", "url": "https://forms.gle/EVki1khzXMhqet1P8"},
        ],
    },
    "1J80aHrt_ybBMoEIKdp402DEOODqpHSsR": {
        "description": (
            "Review functions, scope, parameters, and unpacking, then complete "
            "the coding challenge below.\n\n"
            "Exercise — Function Creation Challenge:\n"
            "Define a function called multiply that accepts two numbers and "
            "returns their product. Test it with:\n"
            "answer = multiply(5, 10)"
        ),
        "resources": [],
    },
}


def fetch_drive_metadata(folder_id: str) -> dict:
    """Return {file_id: metadata} for every file in the Drive folder."""
    token = get_drive_access_token()
    files = {}
    page_token = None
    while True:
        q = urllib.parse.quote(f"'{folder_id}' in parents and trashed = false")
        fields = urllib.parse.quote("nextPageToken,files(id,name,mimeType,size,videoMediaMetadata)")
        url = (
            f"https://www.googleapis.com/drive/v3/files"
            f"?q={q}&fields={fields}&pageSize=200&supportsAllDrives=true&includeItemsFromAllDrives=true"
        )
        if page_token:
            url += f"&pageToken={urllib.parse.quote(page_token)}"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
        with urllib.request.urlopen(req, timeout=30) as r:
            res = json.loads(r.read().decode("utf-8"))
        for f in res.get("files", []):
            dur_ms = (f.get("videoMediaMetadata") or {}).get("durationMillis")
            files[f["id"]] = {
                "id": f["id"],
                "name": f["name"],
                "mimeType": f["mimeType"],
                "size": int(f.get("size") or 0),
                "duration_seconds": int(round(int(dur_ms) / 1000)) if dur_ms else 0,
            }
        page_token = res.get("nextPageToken")
        if not page_token:
            break
    return files


def build_description(ch_title: str, ep_title: str) -> str:
    if ep_title.startswith("Project "):
        return f"Hands-on guided build in {ch_title}: follow along step by step to complete {ep_title}."
    if ep_title.startswith("Section Overview"):
        return f"Quick introduction to what you will learn and build in the {ch_title} chapter."
    if ep_title.startswith("Section Review"):
        return f"Recap of key concepts, tips, and takeaways from {ch_title}."
    return f"Learn {ep_title} as part of {ch_title} with clear explanations and practical Python examples."


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Preview without modifying the DB")
    parser.add_argument("--replace-old", action="store_true", help="Delete the legacy Python course before importing")
    args = parser.parse_args()

    meta = fetch_drive_metadata(FOLDER_ID)
    missing = [fid for ch in CHAPTER_BLUEPRINT for (fid, _, _) in ch["episodes"] if fid not in meta]
    if missing:
        print(f"ERROR: {len(missing)} Drive file IDs missing from folder: {missing}", file=sys.stderr)
        sys.exit(1)

    total_sec = sum(meta[fid]["duration_seconds"] for ch in CHAPTER_BLUEPRINT for (fid, _, _) in ch["episodes"])
    total_min = int(round(total_sec / 60))
    total_eps = sum(len(ch["episodes"]) for ch in CHAPTER_BLUEPRINT)

    print(f"Course: {COURSE_META['title']}")
    print(f"Category: {COURSE_META['category_name']} | Difficulty: {COURSE_META['difficulty']} | Status: {COURSE_META['status']} ({COURSE_META['visibility']})")
    print(f"Chapters: {len(CHAPTER_BLUEPRINT)} | Lessons: {total_eps} | Total Duration: {total_min} min ({total_min // 60}h {total_min % 60}m)")
    for ch in CHAPTER_BLUEPRINT:
        ch_sec = sum(meta[fid]["duration_seconds"] for (fid, _, _) in ch["episodes"])
        print(f"  Ch {ch['number']:2d}: {ch['title']} ({len(ch['episodes'])} lessons, {round(ch_sec/60)} min)")

    if args.dry_run:
        print("DRY_RUN complete — no DB changes made.")
        return

    with conn_ctx() as conn:
        # Remove legacy Python course if requested
        if args.replace_old:
            for old_title in OLD_COURSE_TITLES:
                old = conn.execute("SELECT id, title FROM courses WHERE title=%s", (old_title,)).fetchone()
                if old:
                    conn.execute("DELETE FROM courses WHERE id=%s", (old["id"],))
                    print(f"Deleted old course: {old['title']} ({old['id']})")

        # Ensure category exists
        cat_slug = COURSE_META["category_name"].lower().replace(" ", "-")
        cat = conn.execute("SELECT id FROM course_categories WHERE slug=%s", (cat_slug,)).fetchone()
        if not cat:
            cat = conn.execute(
                "INSERT INTO course_categories (name, slug, description) VALUES (%s,%s,%s) RETURNING id",
                (COURSE_META["category_name"], cat_slug, "Software development and programming courses"),
            ).fetchone()
        cat_id = cat["id"]

        # Match admin creator if present
        admin_row = conn.execute(
            "SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id=u.id "
            "JOIN roles r ON r.id=ur.role_id WHERE r.name='SUPER_ADMIN' ORDER BY u.created_at LIMIT 1"
        ).fetchone()
        created_by = admin_row["id"] if admin_row else None

        # Upsert course by exact title
        existing = conn.execute("SELECT id FROM courses WHERE title=%s", (COURSE_META["title"],)).fetchone()
        if existing:
            course_id = existing["id"]
            conn.execute(
                "UPDATE courses SET subtitle=%s, description=%s, thumbnail_url=%s, banner_url=%s, "
                "category_id=%s, instructor_name=%s, instructor_bio=%s, difficulty=%s, "
                "estimated_duration_minutes=%s, learning_objectives=%s::jsonb, prerequisites=%s::jsonb, "
                "what_you_will_learn=%s::jsonb, status=%s, visibility=%s, "
                "certificate_enabled=%s, certificate_min_completion_percent=%s, updated_at=now() "
                "WHERE id=%s",
                (
                    COURSE_META["subtitle"], COURSE_META["description"],
                    COURSE_META["thumbnail_url"], COURSE_META["banner_url"],
                    cat_id, COURSE_META["instructor_name"], COURSE_META["instructor_bio"],
                    COURSE_META["difficulty"], total_min,
                    json.dumps(COURSE_META["learning_objectives"]),
                    json.dumps(COURSE_META["prerequisites"]),
                    json.dumps(COURSE_META["what_you_will_learn"]),
                    COURSE_META["status"], COURSE_META["visibility"],
                    COURSE_META["certificate_enabled"],
                    COURSE_META["certificate_min_completion_percent"],
                    course_id,
                ),
            )
            print(f"Updated course: {course_id}")
        else:
            course_id = conn.execute(
                "INSERT INTO courses (title, subtitle, description, thumbnail_url, banner_url, "
                "category_id, instructor_name, instructor_bio, difficulty, estimated_duration_minutes, "
                "learning_objectives, prerequisites, what_you_will_learn, status, visibility, "
                "certificate_enabled, certificate_min_completion_percent, created_by) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s::jsonb,%s::jsonb,%s,%s,%s,%s,%s) "
                "RETURNING id",
                (
                    COURSE_META["title"], COURSE_META["subtitle"], COURSE_META["description"],
                    COURSE_META["thumbnail_url"], COURSE_META["banner_url"],
                    cat_id, COURSE_META["instructor_name"], COURSE_META["instructor_bio"],
                    COURSE_META["difficulty"], total_min,
                    json.dumps(COURSE_META["learning_objectives"]),
                    json.dumps(COURSE_META["prerequisites"]),
                    json.dumps(COURSE_META["what_you_will_learn"]),
                    COURSE_META["status"], COURSE_META["visibility"],
                    COURSE_META["certificate_enabled"],
                    COURSE_META["certificate_min_completion_percent"],
                    created_by,
                ),
            ).fetchone()["id"]
            print(f"Created course: {course_id}")

        created_ch = created_ep = updated_ep = 0
        for ch in CHAPTER_BLUEPRINT:
            ch_sec = sum(meta[fid]["duration_seconds"] for (fid, _, _) in ch["episodes"])
            ch_min = int(round(ch_sec / 60))
            ch_row = conn.execute(
                "SELECT id FROM course_chapters WHERE course_id=%s AND chapter_number=%s",
                (course_id, ch["number"]),
            ).fetchone()
            if ch_row:
                ch_id = ch_row["id"]
                conn.execute(
                    "UPDATE course_chapters SET title=%s, description=%s, objectives=%s::jsonb, "
                    "duration_minutes=%s, is_published=TRUE, updated_at=now() WHERE id=%s",
                    (ch["title"], ch["description"], json.dumps(ch["objectives"]), ch_min, ch_id),
                )
            else:
                ch_id = conn.execute(
                    "INSERT INTO course_chapters (course_id, title, description, chapter_number, "
                    "objectives, duration_minutes, is_published) "
                    "VALUES (%s,%s,%s,%s,%s::jsonb,%s,TRUE) RETURNING id",
                    (course_id, ch["title"], ch["description"], ch["number"],
                     json.dumps(ch["objectives"]), ch_min),
                ).fetchone()["id"]
                created_ch += 1

            for ep_num, (fid, ep_title, is_preview) in enumerate(ch["episodes"], 1):
                drive_url = f"https://drive.google.com/file/d/{fid}/view"
                dur_sec = meta[fid]["duration_seconds"]
                extra = LESSON_EXTRAS.get(fid)
                ep_desc = extra["description"] if extra else build_description(ch["title"], ep_title)
                ep_resources = extra["resources"] if extra else []

                ep_row = conn.execute(
                    "SELECT id FROM course_episodes WHERE course_id=%s AND drive_file_id=%s",
                    (course_id, fid),
                ).fetchone()
                if ep_row:
                    conn.execute(
                        "UPDATE course_episodes SET chapter_id=%s, title=%s, description=%s, "
                        "episode_number=%s, drive_url=%s, duration_seconds=%s, resources=%s::jsonb, "
                        "is_preview=%s, is_published=TRUE, updated_at=now() WHERE id=%s",
                        (ch_id, ep_title, ep_desc, ep_num, drive_url, dur_sec,
                         json.dumps(ep_resources), is_preview, ep_row["id"]),
                    )
                    updated_ep += 1
                else:
                    conn.execute(
                        "INSERT INTO course_episodes (chapter_id, course_id, title, description, "
                        "episode_number, drive_url, drive_file_id, duration_seconds, resources, "
                        "is_preview, is_published) "
                        "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,TRUE)",
                        (ch_id, course_id, ep_title, ep_desc, ep_num, drive_url, fid, dur_sec,
                         json.dumps(ep_resources), is_preview),
                    )
                    created_ep += 1

    print(f"DONE: chapters_created={created_ch}, episodes_created={created_ep}, episodes_updated={updated_ep}")


if __name__ == "__main__":
    main()
