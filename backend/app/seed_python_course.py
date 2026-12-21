"""Seed the "Python Programming - Complete Beginner Course" into Orynez Learn.

The course structure (10 chapters, 69 lesson videos and 11 Exercise/Quiz
text files, each with its Google Drive file ID) is embedded in
``app/data/python_course.json`` so this seed is self-contained. The owner
confirmed complete video access was granted for this course, so the Drive
files are linked as-is: each episode stores ``drive_url`` +
``drive_file_id`` exactly like an admin-created episode, and the existing
student watch page embeds the Drive preview player from the file ID.

Exercise/Quiz handling: the episode model supports a ``resources`` JSONB
list (rendered in the watch page "Resources" tab), so every Exercise/Quiz
.txt file is attached as a downloadable resource to the final lesson of
its chapter (the Section Review lesson), with its Drive view URL, file ID
and kind. Nothing is dropped, and the host lesson's description names the
attached files so students can find them.

Idempotent: the course is matched by exact title, chapters by
(course, chapter_number) and episodes by Drive file ID (falling back to
chapter + episode_number). Re-running updates rows in place and creates
no duplicates; student progress/enrollments are never touched. Existing
non-seed resources on a lesson are preserved; any pre-existing extra
episodes in a seeded chapter are renumbered after the seeded lessons
(relative order kept) instead of being deleted.

Run (from ``backend/``, after ``python -m app.migrate`` and
``python -m app.seed``; DATABASE_URL comes from ``backend/.env``):

    python -m app.seed_python_course            # seed / update the course
    python -m app.seed_python_course --dry-run  # print the plan, no DB writes
"""
import json
import re
import sys
from pathlib import Path

import psycopg
from psycopg.rows import dict_row

from .config import settings

DATA_FILE = Path(__file__).resolve().parent / "data" / "python_course.json"

COURSE_TITLE = "Python Programming - Complete Beginner Course"
CATEGORY_NAME = "Programming"
THUMBNAIL_URL = "/course_covers/python-programming.svg"

COURSE = {
    "title": COURSE_TITLE,
    "subtitle": "Learn Python from zero - variables, loops, functions and OOP, "
                "with hands-on projects in every chapter.",
    "description": (
        "A complete beginner-friendly Python course inside Orynez Learn. "
        "Start by installing Python and touring the IDLE environment, then "
        "build real foundations step by step: variables, numbers, strings, "
        "logic and conditional flow, data structures, loops, functions and "
        "object-oriented programming. Every chapter mixes short concept "
        "lessons with guided mini-projects - a health potion, an email "
        "slicer, a cinema simulator, a Tic-Tac-Toe game and your own bank - "
        "plus exercise and quiz files to practise what you have learned. "
        "No prior programming experience is needed."
    ),
    "thumbnail_url": THUMBNAIL_URL,
    "banner_url": THUMBNAIL_URL,
    "instructor_name": "Orynez Learn",
    "instructor_bio": "Orynez Learn publishes practical, project-based courses "
                      "for beginners, by Orynez (orynez.com).",
    "difficulty": "Beginner",
    # Lesson durations are not part of the supplied structure; 0 = unknown
    # (the UI renders it as "-") rather than an invented total.
    "estimated_duration_minutes": 0,
    "learning_objectives": [
        "Install Python and write/run scripts in IDLE",
        "Use variables, numbers and strings confidently",
        "Control program flow with conditionals and loops",
        "Work with lists, tuples and dictionaries",
        "Write reusable functions with scope, *args and **kwargs",
        "Model real things with classes and objects (OOP)",
    ],
    "prerequisites": [
        "A computer with Windows or Linux",
        "No prior programming experience required",
    ],
    "what_you_will_learn": [
        "Python syntax from the very first script",
        "String methods, slicing and formatting",
        "Booleans, comparison and logical operators",
        "Data structures: lists, tuples, dictionaries",
        "While/for loops and list comprehensions",
        "Functions, parameters and variable scope",
        "Objects, classes and object-oriented design",
        "11 guided mini-projects across the course",
    ],
    "status": "Published",
    "visibility": "public",
    "certificate_enabled": True,
    "certificate_min_completion_percent": 100,
}

# Clean chapter titles/descriptions in course order (matches the 10 source
# folders in data/python_course.json, in order).
CHAPTERS = [
    ("Course Introduction",
     "How this course is structured and how to get the most from it.",
     ["Understand the course roadmap"]),
    ("Installing Python & Getting Started",
     "Install Python on Windows or Linux and take a tour of IDLE, the "
     "Python interactive development environment.",
     ["Install Python", "Run code in IDLE"]),
    ("Variables",
     "Variables are simple little boxes for storing data - create, name "
     "and update them in your scripts.",
     ["Create and update variables"]),
    ("Numbers in Python",
     "Arithmetic, floats, modulo and operator ordering, applied in a "
     "health-potion project.",
     ["Do arithmetic in Python", "Use the math module"]),
    ("Strings - Handling Text",
     "Create, format, slice and transform text with string methods, "
     "building a greeting app and an email slicer.",
     ["Format and slice strings", "Use common string methods"]),
    ("Logic & Conditional Flow",
     "Booleans, comparison and logical operators, and if statements that "
     "let your programs make decisions.",
     ["Use booleans and comparisons", "Branch with if statements"]),
    ("Data Structures",
     "Lists, tuples and dictionaries for organising collections of data, "
     "with security-system, database and cinema projects.",
     ["Work with lists and tuples", "Store data in dictionaries"]),
    ("Loops",
     "While and for loops plus list comprehensions, practised with a "
     "conversation simulator and a Pig Latin translator.",
     ["Repeat work with loops", "Write list comprehensions"]),
    ("Functions",
     "Define reusable functions, understand scope, keyword arguments, "
     "*args/**kwargs, and build a Tic-Tac-Toe game.",
     ["Define and call functions", "Manage scope and arguments"]),
    ("Object-Oriented Programming",
     "Objects and classes from first principles - mint coins and build "
     "your own bank with OOP.",
     ["Create classes and objects", "Design simple OOP programs"]),
]

_SMALL_WORDS = {"a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with"}
_ACRONYMS = {"ide": "IDE", "oop": "OOP", "idle": "IDLE", "args": "*args", "kwargs": "**kwargs"}
_TITLE_OVERRIDES = {
    "01-course-structure.mxf.mp4": "Course Structure",
    "04-Meeting-Idle-Take-A-Tour-Of-The-Python-Interactive-Developer-Environment-Ide-1.m4v":
        "Meeting IDLE - Take a Tour of the Python Interactive Developer Environment (IDE)",
    "10-Basic-Arithmetic-Floats-And-Modulo-1-1.m4v": "Basic Arithmetic, Floats and Modulo",
    "28-Booleans-Comparison-Operators-1-1.m4v": "Booleans & Comparison Operators",
    "30-Python-Logical-Operators-Part-1-Not-And-1-1.m4v":
        "Python Logical Operators - Part 1: NOT & AND",
    "31-Python-Logical-Operators-Part-2-Or-Operator-1-1.m4v":
        "Python Logical Operators - Part 2: OR Operator",
    "58-Packing-Unpacking-Using-Args-And-Kwargs-1-1.m4v":
        "Packing & Unpacking Using *args and **kwargs",
    "63-Objects-And-Classes-What-Are-They-1-1.m4v": "Objects and Classes - What Are They?",
}


def clean_title(filename: str) -> str:
    """Turn a Drive filename into a clean lesson title.

    Strips leading numbering, extensions and trailing export suffixes
    ("-1", "-1-1"), turns dashes into spaces, fixes casing and acronyms
    (IDE/OOP/IDLE), and punctuates project/part titles.
    """
    if filename in _TITLE_OVERRIDES:
        return _TITLE_OVERRIDES[filename]
    s = filename
    while True:  # .m4v / .mxf.mp4 / -1.Mp4-1.m4v style endings
        stripped = re.sub(r"(\.(m4v|mp4|mxf|mov|webm|txt))([\-_]\d+)?$", "", s, flags=re.I)
        stripped = re.sub(r"[\-_]\d+\.(m4v|mp4|mxf)$", "", stripped, flags=re.I)
        if stripped == s:
            break
        s = stripped
    s = re.sub(r"^\d+[\-_ ]+", "", s)  # leading numbering
    tokens = [t for t in re.split(r"[\-_ ]+", s) if t]
    trailing_ones = 0
    while trailing_ones < len(tokens) and tokens[-1 - trailing_ones] == "1":
        trailing_ones += 1
    if trailing_ones:
        before = tokens[-1 - trailing_ones].lower() if len(tokens) > trailing_ones else ""
        keep = 1 if before == "part" else 0  # keep the 1 in "Part 1"
        tokens = tokens[: len(tokens) - trailing_ones + keep]
    words = []
    for i, token in enumerate(tokens):
        low = token.lower()
        if low in _ACRONYMS:
            words.append(_ACRONYMS[low])
        elif token.isdigit():
            words.append(token)
        elif low in _SMALL_WORDS and i > 0:
            words.append(low)
        else:
            words.append(low.capitalize())
    title = " ".join(words)
    m = re.match(r"^Project (\d+) (.+?) Part (\d+) (.+)$", title)
    if m:
        title = f"Project {m.group(1)}: {m.group(2)} - Part {m.group(3)}: {m.group(4)}"
    else:
        m = re.match(r"^Project (\d+) (.+?) Part (\d+)$", title)
        if m:
            title = f"Project {m.group(1)}: {m.group(2)} - Part {m.group(3)}"
        else:
            m = re.match(r"^Project (\d+) (.+)$", title)
            if m:
                title = f"Project {m.group(1)}: {m.group(2)}"
            else:
                m = re.match(r"^(.+?) Part (\d+) (.+)$", title)
                if m:
                    title = f"{m.group(1)} - Part {m.group(2)}: {m.group(3)}"
    title = title.replace("Tic Tac Toe", "Tic-Tac-Toe")
    if title.endswith(" Optional"):
        title = title[: -len(" Optional")] + " (Optional)"
    if title.startswith("What ") and not title.endswith("?"):
        title += "?"
    return title


def drive_view_url(file_id: str) -> str:
    return f"https://drive.google.com/file/d/{file_id}/view?usp=sharing"


def build_plan(structure=None):
    """Validate the embedded structure and build the seed plan."""
    if structure is None:
        structure = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    if len(structure) != len(CHAPTERS):
        raise ValueError(
            f"Expected {len(CHAPTERS)} chapters in {DATA_FILE.name}, got {len(structure)}")
    plan = []
    for idx, (source, (title, description, objectives)) in enumerate(zip(structure, CHAPTERS), 1):
        videos, resources = [], []
        for f in source.get("files", []):
            if not f.get("id") or not f.get("name"):
                raise ValueError(f"Chapter {idx}: file entry missing name/id: {f!r}")
            if (f.get("mime") or "").startswith("video/"):
                videos.append(f)
            else:
                resources.append(f)
        if not videos:
            raise ValueError(f"Chapter {idx} ({title}) has no videos to host resources on")
        episodes = []
        for n, f in enumerate(videos, 1):
            episodes.append({
                "episode_number": n,
                "title": clean_title(f["name"]),
                "drive_file_id": f["id"],
                "drive_url": drive_view_url(f["id"]),
                "source_name": f["name"],
                "resources": [],
            })
        # Exercise/Quiz files ride on the chapter's final lesson.
        host = episodes[-1]
        for f in resources:
            label = re.sub(r"\.txt$", "", f["name"], flags=re.I).strip()
            kind = "quiz" if label.lower().startswith("quiz") else "exercise"
            host["resources"].append({
                "title": f"{label} ({kind} file)",
                "url": drive_view_url(f["id"]),
                "drive_file_id": f["id"],
                "mime_type": f.get("mime") or "text/plain",
                "kind": kind,
            })
        for ep in episodes:
            desc = f"Part of “{title}” in {COURSE_TITLE}."
            if ep["resources"]:
                names = ", ".join(r["title"].replace(" (exercise file)", "")
                                  .replace(" (quiz file)", "") for r in ep["resources"])
                desc += (f" Downloadable resources attached to this lesson "
                         f"(Resources tab): {names}.")
            ep["description"] = desc
        plan.append({
            "chapter_number": idx,
            "title": title,
            "description": description,
            "objectives": objectives,
            "source_folder": source.get("chapter"),
            "episodes": episodes,
        })
    return plan


def _merge_resources(existing, seeded):
    """Seeded resources replace their previous versions (matched by Drive
    file ID); anything an admin added by hand is preserved."""
    seeded_ids = {r["drive_file_id"] for r in seeded}
    kept = []
    for r in existing or []:
        rid = r.get("drive_file_id") if isinstance(r, dict) else None
        url = r.get("url") if isinstance(r, dict) else r
        if rid in seeded_ids or any(url == s["url"] for s in seeded):
            continue
        kept.append(r)
    return seeded + kept


def seed_python_course(db_url=None):
    """Create/update the Python course. Returns a summary dict."""
    plan = build_plan()
    url = db_url or settings.DATABASE_URL
    summary = {"course_created": False, "chapters_created": 0, "chapters_updated": 0,
               "episodes_created": 0, "episodes_updated": 0, "resources": 0,
               "existing_episodes_renumbered": 0}
    with psycopg.connect(url, row_factory=dict_row, prepare_threshold=None) as conn:
        with conn.transaction():
            category = conn.execute(
                "INSERT INTO course_categories (name, slug, description, is_active) "
                "VALUES (%s, 'programming', 'Coding, software and development courses', TRUE) "
                "ON CONFLICT (name) DO UPDATE SET is_active = TRUE RETURNING id",
                (CATEGORY_NAME,)).fetchone()
            admin = conn.execute(
                "SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id = u.id "
                "JOIN roles r ON r.id = ur.role_id WHERE r.name = 'SUPER_ADMIN' "
                "ORDER BY u.created_at LIMIT 1").fetchone()

            course = conn.execute(
                "SELECT * FROM courses WHERE title = %s ORDER BY created_at LIMIT 1",
                (COURSE_TITLE,)).fetchone()
            values = (COURSE["subtitle"], COURSE["description"], COURSE["thumbnail_url"],
                      COURSE["banner_url"], category["id"], COURSE["instructor_name"],
                      COURSE["instructor_bio"], COURSE["difficulty"],
                      COURSE["estimated_duration_minutes"],
                      json.dumps(COURSE["learning_objectives"]),
                      json.dumps(COURSE["prerequisites"]),
                      json.dumps(COURSE["what_you_will_learn"]),
                      COURSE["status"], COURSE["visibility"],
                      COURSE["certificate_enabled"],
                      COURSE["certificate_min_completion_percent"])
            if course is None:
                course = conn.execute(
                    "INSERT INTO courses (title, subtitle, description, thumbnail_url, "
                    "banner_url, category_id, instructor_name, instructor_bio, difficulty, "
                    "estimated_duration_minutes, learning_objectives, prerequisites, "
                    "what_you_will_learn, status, visibility, certificate_enabled, "
                    "certificate_min_completion_percent, created_by) VALUES "
                    "(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s::jsonb,%s::jsonb,%s,%s,%s,%s,%s) "
                    "RETURNING *",
                    (COURSE_TITLE,) + values + (admin["id"] if admin else None,)).fetchone()
                summary["course_created"] = True
            else:
                course = conn.execute(
                    "UPDATE courses SET subtitle=%s, description=%s, thumbnail_url=%s, "
                    "banner_url=%s, category_id=%s, instructor_name=%s, instructor_bio=%s, "
                    "difficulty=%s, estimated_duration_minutes=%s, "
                    "learning_objectives=%s::jsonb, prerequisites=%s::jsonb, "
                    "what_you_will_learn=%s::jsonb, status=%s, visibility=%s, "
                    "certificate_enabled=%s, certificate_min_completion_percent=%s, "
                    "created_by = COALESCE(created_by, %s), updated_at = now() "
                    "WHERE id = %s RETURNING *",
                    values + (admin["id"] if admin else None, course["id"])).fetchone()
            course_id = course["id"]
            summary["course_id"] = str(course_id)

            existing_episodes = conn.execute(
                "SELECT * FROM course_episodes WHERE course_id = %s", (course_id,)).fetchall()
            by_drive_id = {e["drive_file_id"]: e for e in existing_episodes if e["drive_file_id"]}
            by_position = {(str(e["chapter_id"]), e["episode_number"]): e
                           for e in existing_episodes}
            matched_ids = set()

            for chapter in plan:
                row = conn.execute(
                    "SELECT * FROM course_chapters WHERE course_id = %s AND chapter_number = %s",
                    (course_id, chapter["chapter_number"])).fetchone()
                if row is None:
                    row = conn.execute(
                        "INSERT INTO course_chapters (course_id, title, description, "
                        "chapter_number, objectives, is_published) "
                        "VALUES (%s,%s,%s,%s,%s::jsonb,TRUE) RETURNING *",
                        (course_id, chapter["title"], chapter["description"],
                         chapter["chapter_number"],
                         json.dumps(chapter["objectives"]))).fetchone()
                    summary["chapters_created"] += 1
                else:
                    row = conn.execute(
                        "UPDATE course_chapters SET title=%s, description=%s, "
                        "objectives=%s::jsonb, is_published=TRUE, updated_at=now() "
                        "WHERE id=%s RETURNING *",
                        (chapter["title"], chapter["description"],
                         json.dumps(chapter["objectives"]), row["id"])).fetchone()
                    summary["chapters_updated"] += 1
                chapter["id"] = row["id"]

            # Match episodes first, park them on negative numbers so final
            # renumbering can never hit UNIQUE (chapter_id, episode_number).
            for chapter in plan:
                for ep in chapter["episodes"]:
                    existing = by_drive_id.get(ep["drive_file_id"]) or by_position.get(
                        (str(chapter["id"]), ep["episode_number"]))
                    if existing is not None and str(existing["id"]) in matched_ids:
                        existing = None
                    ep["existing"] = existing
                    if existing is not None:
                        matched_ids.add(str(existing["id"]))
            park = -1
            for chapter in plan:
                for ep in chapter["episodes"]:
                    if ep["existing"] is not None:
                        conn.execute(
                            "UPDATE course_episodes SET chapter_id=%s, episode_number=%s "
                            "WHERE id=%s", (chapter["id"], park, ep["existing"]["id"]))
                        park -= 1
            # Pre-existing extra episodes in seeded chapters move after the
            # seeded lessons (order preserved), never deleted.
            seeded_chapter_ids = {str(c["id"]) for c in plan}
            extras = [e for e in existing_episodes
                      if str(e["id"]) not in matched_ids
                      and str(e["chapter_id"]) in seeded_chapter_ids]
            extras.sort(key=lambda e: (str(e["chapter_id"]), e["episode_number"]))
            counters = {}
            for e in extras:
                ch = next(c for c in plan if str(c["id"]) == str(e["chapter_id"]))
                counters[str(e["chapter_id"])] = counters.get(
                    str(e["chapter_id"]), len(ch["episodes"])) + 1
                conn.execute(
                    "UPDATE course_episodes SET episode_number=%s, updated_at=now() WHERE id=%s",
                    (counters[str(e["chapter_id"])], e["id"]))
                summary["existing_episodes_renumbered"] += 1

            first = True
            for chapter in plan:
                for ep in chapter["episodes"]:
                    summary["resources"] += len(ep["resources"])
                    is_preview = first
                    first = False
                    if ep["existing"] is None:
                        conn.execute(
                            "INSERT INTO course_episodes (chapter_id, course_id, title, "
                            "description, episode_number, drive_url, drive_file_id, "
                            "resources, is_preview, is_published) VALUES "
                            "(%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,TRUE)",
                            (chapter["id"], course_id, ep["title"], ep["description"],
                             ep["episode_number"], ep["drive_url"], ep["drive_file_id"],
                             json.dumps(ep["resources"]), is_preview))
                        summary["episodes_created"] += 1
                    else:
                        resources = _merge_resources(ep["existing"]["resources"], ep["resources"])
                        conn.execute(
                            "UPDATE course_episodes SET chapter_id=%s, title=%s, "
                            "description=%s, episode_number=%s, drive_url=%s, "
                            "drive_file_id=%s, resources=%s::jsonb, is_preview=%s, "
                            "is_published=TRUE, updated_at=now() WHERE id=%s",
                            (chapter["id"], ep["title"], ep["description"],
                             ep["episode_number"], ep["drive_url"], ep["drive_file_id"],
                             json.dumps(resources), is_preview, ep["existing"]["id"]))
                        summary["episodes_updated"] += 1
    summary["chapters"] = len(plan)
    summary["episodes"] = sum(len(c["episodes"]) for c in plan)
    return summary


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if "--dry-run" in argv:
        plan = build_plan()
        total_eps = total_res = 0
        for chapter in plan:
            print(f"{chapter['chapter_number']:>2}. {chapter['title']} "
                  f"({len(chapter['episodes'])} lessons)")
            for ep in chapter["episodes"]:
                total_eps += 1
                total_res += len(ep["resources"])
                suffix = (f"  [+{len(ep['resources'])} resources]"
                          if ep["resources"] else "")
                print(f"     {ep['episode_number']:>2}. {ep['title']}{suffix}")
        print(f"\n{len(plan)} chapters, {total_eps} lessons, {total_res} resources "
              f"(dry run - nothing written)")
        return
    db_url = next((a for a in argv if not a.startswith("--")), None)
    summary = seed_python_course(db_url)
    action = "created" if summary["course_created"] else "updated"
    print(f"Python course {action}: {COURSE_TITLE} (id {summary['course_id']})")
    print(f"  chapters: {summary['chapters']} "
          f"({summary['chapters_created']} created, {summary['chapters_updated']} updated)")
    print(f"  lessons:  {summary['episodes']} "
          f"({summary['episodes_created']} created, {summary['episodes_updated']} updated)")
    print(f"  exercise/quiz resources attached: {summary['resources']}")
    if summary["existing_episodes_renumbered"]:
        print(f"  pre-existing extra episodes renumbered after seeded lessons: "
              f"{summary['existing_episodes_renumbered']}")


if __name__ == "__main__":
    main()
