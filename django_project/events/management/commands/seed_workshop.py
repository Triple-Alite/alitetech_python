from django.core.management.base import BaseCommand
from events.models import (
    CurriculumModule,
    EventSettings,
    FaqItem,
    InstructorProfile,
    LearningOutcome,
    ScheduleItem,
)


class Command(BaseCommand):
    help = "Seeds initial workshop content idempotently for ALITETECH Python Beginners Workshop 2027."

    def handle(self, *args, **options):
        EventSettings.get_solo()

        if not LearningOutcome.objects.exists():
            outcomes = [
                ("Introduction to Programming and Python", "Understand how computers interpret instructions and why Python is ideal for beginners."),
                ("Python Installation and Environment Setup", "Install Python cleanly, configure a code editor, and run your first script from the terminal."),
                ("Variables and Data Types", "Store and inspect text, whole numbers, decimals, and Boolean values."),
                ("Operators and Expressions", "Perform arithmetic, comparisons, and logical checks to compute results."),
                ("Conditional Statements", "Guide program decisions using if, elif, and else blocks."),
                ("Loops and Repetition", "Automate repetitive work cleanly using for loops, while loops, and range()."),
                ("Writing Reusable Functions", "Break problems into readable functions with parameters and return values."),
                ("Lists, Tuples, and Dictionaries", "Organise related information using Python collections."),
                ("Working with Strings", "Format output, clean user input, slice text, and use f-strings."),
                ("Building Simple Python Projects", "Combine core building blocks into a working mini-application."),
                ("Debugging and Problem-Solving", "Read error tracebacks calmly and handle common input errors."),
                ("Real-World Applications of Python", "Explore next steps in web development, automation, and data analysis."),
            ]
            LearningOutcome.objects.bulk_create(
                [LearningOutcome(order=i + 1, title=t, description=d) for i, (t, d) in enumerate(outcomes)]
            )

        if not CurriculumModule.objects.exists():
            modules = [
                (1, 1, 60, "Introduction to Programming & Understanding Python", "How software works, problem decomposition, and real-world Python examples.", "Algorithms;Interpreted languages;Python use cases", "Map everyday tasks into step-by-step pseudocode."),
                (1, 2, 60, "Installing and Setting Up Python", "Verify Python installations on Windows, macOS, and Linux, and configure an editor.", "Python interpreter;PATH;Interactive shell", "Write and run hello_minna.py from the terminal."),
                (1, 3, 60, "Variables, Data Types & User Input", "Store strings, integers, floats, and Booleans, convert input, and format output.", "str, int, float, bool;input();f-strings", "Build an interactive participant profile card."),
                (1, 4, 60, "Operators and Conditional Statements", "Combine arithmetic, comparison, and logical operators with if / elif / else.", "Arithmetic;Boolean logic;Branching", "Build a score grade classifier."),
                (1, 5, 75, "Loops & Control Flow", "Master for loops, while loops, break, continue, and counters.", "for & range();while loops;Accumulators", "Write a multiplication helper and guessing game."),
                (1, 6, 75, "Day 1 Practical Coding Exercises", "Guided lab uniting variables, conditions, and loops with mentor support.", "Problem reading;Edge cases;Peer walkthrough", "Complete a 3-challenge Day 1 problem set."),
                (2, 1, 60, "Functions and Modular Thinking", "Turn repeated logic into clean functions with parameters and return values.", "def & return;Scope basics;Code organisation", "Refactor Day 1 calculators into functions."),
                (2, 2, 75, "Lists, Tuples, and Dictionaries", "Store collections of items, understand mutability, and iterate through records.", "List methods;Tuples;Dictionaries", "Build a workshop attendance register."),
                (2, 3, 60, "String Manipulation & Formatting", "Clean, search, split, join, and format user-supplied text cleanly.", "strip & split;Slicing;Formatting", "Build a text cleaner and receipt summary."),
                (2, 4, 60, "Basic Error Handling and Debugging", "Decode SyntaxError, TypeError, and ValueError tracebacks and use try/except.", "Tracebacks;try/except;Print debugging", "Debug five broken scripts and harden a menu."),
                (2, 5, 90, "Practical Python Capstone Project", "Build a complete beginner project: Expense Tracker, Quiz App, or Gradebook.", "Feature planning;Integration;Testing", "Develop and test your Day 2 Python project."),
                (2, 6, 45, "Project Presentations, Pathways & Feedback", "Present finished projects, explore next steps, and share feedback.", "Live demos;Learning roadmap;Feedback", "Deliver a 2–3 minute project walkthrough."),
            ]
            CurriculumModule.objects.bulk_create(
                [
                    CurriculumModule(day=d, order=o, duration_minutes=m, title=t, summary=s, topics_text=tp, practical_lab=lab)
                    for d, o, m, t, s, tp, lab in modules
                ]
            )

        if not ScheduleItem.objects.exists():
            schedule = [
                (1, 1, "08:30 – 09:00", "Check-In & Setup Assistance", "Arrival at Engineering Library and installation checks.", "ALITETECH Team", True),
                (1, 2, "09:00 – 10:00", "Welcome & Introduction to Python", "Opening remarks and overview of Python programming.", "Facilitator Slot 1 (TBC)", False),
                (1, 3, "10:00 – 11:00", "Python Installation & Setup", "Configuring Python and code editor hands-on.", "Facilitator Slot 2 (TBC)", False),
                (1, 4, "11:00 – 11:15", "Short Break", "Refreshments and networking.", "—", True),
                (1, 5, "11:15 – 12:15", "Variables, Data Types & Input", "Strings, numbers, Booleans, and f-strings.", "Facilitator Slot 3 (TBC)", False),
                (1, 6, "12:15 – 13:15", "Operators & Conditionals", "Arithmetic, comparisons, and if/elif/else.", "Facilitator Slot 1 (TBC)", False),
                (1, 7, "13:15 – 14:00", "Midday Break", "Lunch and laptop troubleshooting.", "—", True),
                (1, 8, "14:00 – 15:15", "Loops & Control Flow", "for loops, while loops, and iteration patterns.", "Facilitator Slot 4 (TBC)", False),
                (1, 9, "15:15 – 16:30", "Practical Coding Exercises", "Mentor-guided Day 1 challenge set.", "All Instructors (TBC)", False),
                (2, 1, "08:45 – 09:00", "Arrival & Day 1 Recap", "Review questions from Day 1.", "ALITETECH Team", True),
                (2, 2, "09:00 – 10:00", "Functions & Modular Code", "Reusable functions, parameters, and return values.", "Facilitator Slot 2 (TBC)", False),
                (2, 3, "10:00 – 11:15", "Lists, Tuples & Dictionaries", "Working with Python collections.", "Facilitator Slot 3 (TBC)", False),
                (2, 4, "11:15 – 11:30", "Short Break", "Stretch break and quick Q&A.", "—", True),
                (2, 5, "11:30 – 12:30", "String Manipulation", "Cleaning, splitting, and formatting text.", "Facilitator Slot 4 (TBC)", False),
                (2, 6, "12:30 – 13:30", "Error Handling & Debugging Clinic", "Reading tracebacks and using try/except.", "Facilitator Slot 5 (TBC)", False),
                (2, 7, "13:30 – 14:15", "Midday Break", "Lunch and project planning.", "—", True),
                (2, 8, "14:15 – 15:45", "Practical Python Project Lab", "Build your beginner project with mentors.", "All Instructors (TBC)", False),
                (2, 9, "15:45 – 16:30", "Presentations, Closing & Feedback", "Short demos, roadmap, and closing feedback.", "ALITETECH Team", False),
            ]
            ScheduleItem.objects.bulk_create(
                [
                    ScheduleItem(day=d, order=o, time_range=tr, session=se, description=de, facilitator=f, is_break=b)
                    for d, o, tr, se, de, f, b in schedule
                ]
            )

        if not InstructorProfile.objects.exists():
            roles = [
                ("Lead Instructor — Slot 1", "Python Fundamentals, Curriculum Lead"),
                ("Instructor — Slot 2", "Setup & Tooling, Functions"),
                ("Instructor — Slot 3", "Data Structures, Problem Solving"),
                ("Mentor — Slot 4", "Debugging, Lab Guidance"),
                ("Mentor — Slot 5", "Project Coaching, Code Review"),
            ]
            InstructorProfile.objects.bulk_create(
                [
                    InstructorProfile(
                        order=i + 1,
                        name=name,
                        title="Profile to be announced",
                        bio="Biography and background will be published here once confirmed by ALITETECH.",
                        skills_text=skills,
                        is_placeholder=True,
                    )
                    for i, (name, skills) in enumerate(roles)
                ]
            )

        if not FaqItem.objects.exists():
            faqs = [
                ("Who can attend?", "Beginners of all ages interested in learning Python from scratch."),
                ("Do I need previous Python experience?", "No prior programming experience is required."),
                ("Is registration free?", "Yes, participation is completely free. Spaces are limited to 30 participants."),
                ("Do I need to bring my laptop?", "Yes, bring a laptop and charger if available. Note it on the form if you need pairing support."),
                ("Where will the workshop take place?", "Engineering Library, Federal University of Technology, Minna, Niger State, Nigeria."),
                ("Will participants receive learning materials?", "Yes—slides, sample code, practice exercises, and follow-up learning resources."),
                ("Will there be practical coding sessions?", "Yes, with over six hours of guided Python instruction each day."),
                ("How do I register?", "Click any Register button on the website to open the official external Google Forms link in a new tab."),
                ("Can I attend if I am not a FUT Minna student?", "Yes. Non-FUT Minna learners are welcome to register early."),
            ]
            FaqItem.objects.bulk_create(
                [FaqItem(order=i + 1, question=q, answer=a) for i, (q, a) in enumerate(faqs)]
            )

        self.stdout.write(self.style.SUCCESS("Workshop seed data verified."))
