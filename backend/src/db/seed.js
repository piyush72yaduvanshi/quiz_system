import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../models/user.js";
import { Quiz } from "../models/quiz.js";
import { Attempt } from "../models/attempt.js";

const DEMO_USERS = [
    {
        name: "Dr. Aarav Sharma",
        email: "admin@quizsystem.edu",
        password: "Password@123",
        role: "admin",
        isEmailVerified: true,
    },
    {
        name: "Prof. Priya Verma",
        email: "mentor@quizsystem.edu",
        password: "Password@123",
        role: "mentor",
        isEmailVerified: true,
    },
    {
        name: "Rohan Mehta",
        email: "student@quizsystem.edu",
        password: "Password@123",
        role: "user",
        isEmailVerified: true,
    },
];

const getSampleQuizzes = (mentorId) => [
    {
        title: "Modern Web Development Fundamentals",
        description:
            "Test your knowledge of HTML5 semantics, CSS layout systems, JavaScript event loops, and React core concepts.",
        category: "Web Development",
        difficulty: "easy",
        createdBy: mentorId,
        timeLimitMinutes: 10,
        passingScore: 60,
        maxAttempts: 5,
        shuffleQuestions: true,
        shuffleOptions: true,
        showAnswersAfterSubmit: true,
        isPublished: true,
        tags: ["HTML", "CSS", "JavaScript", "React"],
        questions: [
            {
                questionText:
                    "Which HTTP status code indicates that a new resource was successfully created?",
                type: "mcq",
                points: 2,
                explanation:
                    "HTTP 201 Created indicates the request succeeded and led to the creation of one or more resources.",
                options: [
                    { text: "200 OK", isCorrect: false },
                    { text: "201 Created", isCorrect: true },
                    { text: "204 No Content", isCorrect: false },
                    { text: "304 Not Modified", isCorrect: false },
                ],
            },
            {
                questionText:
                    "In JavaScript, `const` prevents mutation of properties inside an object.",
                type: "true-false",
                points: 1,
                explanation:
                    "`const` prevents reassigning the variable binding itself, not mutating properties of the referenced object.",
                options: [
                    { text: "True", isCorrect: false },
                    { text: "False", isCorrect: true },
                ],
            },
            {
                questionText:
                    "Which of the following are valid CSS Flexbox properties? (Select all that apply)",
                type: "multi-select",
                points: 3,
                explanation:
                    "`justify-content`, `align-items`, and `flex-direction` are Flexbox properties, while `grid-template-columns` belongs to CSS Grid.",
                options: [
                    { text: "justify-content", isCorrect: true },
                    { text: "align-items", isCorrect: true },
                    { text: "grid-template-columns", isCorrect: false },
                    { text: "flex-direction", isCorrect: true },
                ],
            },
            {
                questionText:
                    "Which React Hook is used to perform side effects such as data fetching or subscriptions?",
                type: "mcq",
                points: 2,
                explanation:
                    "`useEffect` runs side effects after render and optionally cleans them up.",
                options: [
                    { text: "useMemo", isCorrect: false },
                    { text: "useState", isCorrect: false },
                    { text: "useEffect", isCorrect: true },
                    { text: "useRef", isCorrect: false },
                ],
            },
            {
                questionText:
                    "Semantic HTML elements like `<header>`, `<nav>`, and `<main>` improve accessibility and SEO.",
                type: "true-false",
                points: 1,
                explanation:
                    "Screen readers and search engines rely on semantic landmarks to understand page structure.",
                options: [
                    { text: "True", isCorrect: true },
                    { text: "False", isCorrect: false },
                ],
            },
        ],
    },
    {
        title: "Data Structures & Algorithms Mastery",
        description:
            "Core computer science concepts covering time complexity, trees, graphs, sorting algorithms, and dynamic programming.",
        category: "Data Structures",
        difficulty: "medium",
        createdBy: mentorId,
        timeLimitMinutes: 15,
        passingScore: 60,
        maxAttempts: 3,
        shuffleQuestions: true,
        shuffleOptions: true,
        showAnswersAfterSubmit: true,
        isPublished: true,
        tags: ["DSA", "Algorithms", "Big-O", "Trees"],
        questions: [
            {
                questionText:
                    "What is the average-case time complexity of searching for a key in a balanced Binary Search Tree (BST)?",
                type: "mcq",
                points: 2,
                explanation:
                    "In a balanced BST of height O(log n), each comparison halves the remaining search space.",
                options: [
                    { text: "O(1)", isCorrect: false },
                    { text: "O(log n)", isCorrect: true },
                    { text: "O(n)", isCorrect: false },
                    { text: "O(n log n)", isCorrect: false },
                ],
            },
            {
                questionText:
                    "Which data structure follows the FIFO (First In, First Out) principle?",
                type: "mcq",
                points: 1,
                explanation:
                    "A Queue removes elements in the same order they were inserted (FIFO).",
                options: [
                    { text: "Stack", isCorrect: false },
                    { text: "Queue", isCorrect: true },
                    { text: "Binary Heap", isCorrect: false },
                    { text: "Hash Table", isCorrect: false },
                ],
            },
            {
                questionText:
                    "Merge Sort always runs in O(n log n) time in the best, average, and worst cases.",
                type: "true-false",
                points: 2,
                explanation:
                    "Merge Sort always divides the array in half and merges in linear time, guaranteeing O(n log n).",
                options: [
                    { text: "True", isCorrect: true },
                    { text: "False", isCorrect: false },
                ],
            },
            {
                questionText:
                    "Which algorithms are used to find the Shortest Path in a graph? (Select all that apply)",
                type: "multi-select",
                points: 3,
                explanation:
                    "Dijkstra's and Bellman-Ford compute shortest paths; Kruskal's computes a Minimum Spanning Tree.",
                options: [
                    { text: "Dijkstra's Algorithm", isCorrect: true },
                    { text: "Bellman-Ford Algorithm", isCorrect: true },
                    { text: "Kruskal's Algorithm", isCorrect: false },
                    { text: "BFS (for unweighted graphs)", isCorrect: true },
                ],
            },
            {
                questionText:
                    "Which traversal of a Binary Search Tree yields its elements in sorted ascending order?",
                type: "mcq",
                points: 2,
                explanation:
                    "Inorder traversal visits Left -> Root -> Right, producing sorted order in a BST.",
                options: [
                    { text: "Preorder", isCorrect: false },
                    { text: "Inorder", isCorrect: true },
                    { text: "Postorder", isCorrect: false },
                    { text: "Level-order", isCorrect: false },
                ],
            },
        ],
    },
    {
        title: "Database Management Systems (DBMS)",
        description:
            "Assess your understanding of SQL, ACID properties, normalization, indexing, and NoSQL databases like MongoDB.",
        category: "Databases",
        difficulty: "medium",
        createdBy: mentorId,
        timeLimitMinutes: 12,
        passingScore: 50,
        maxAttempts: 3,
        shuffleQuestions: true,
        shuffleOptions: true,
        showAnswersAfterSubmit: true,
        isPublished: true,
        tags: ["SQL", "MongoDB", "ACID", "Normalization"],
        questions: [
            {
                questionText:
                    "What does the 'I' stand for in ACID database transactions?",
                type: "mcq",
                points: 2,
                explanation:
                    "ACID stands for Atomicity, Consistency, Isolation, and Durability.",
                options: [
                    { text: "Indexing", isCorrect: false },
                    { text: "Integrity", isCorrect: false },
                    { text: "Isolation", isCorrect: true },
                    { text: "Immutability", isCorrect: false },
                ],
            },
            {
                questionText:
                    "In SQL, which clause is used to filter groups created by `GROUP BY`?",
                type: "mcq",
                points: 2,
                explanation:
                    "`WHERE` filters rows before grouping; `HAVING` filters grouped rows after aggregation.",
                options: [
                    { text: "WHERE", isCorrect: false },
                    { text: "HAVING", isCorrect: true },
                    { text: "FILTER", isCorrect: false },
                    { text: "ORDER BY", isCorrect: false },
                ],
            },
            {
                questionText:
                    "A foreign key in a relational table must always reference a unique or primary key in another table.",
                type: "true-false",
                points: 1,
                explanation:
                    "Referential integrity requires foreign keys to match a candidate/primary/unique key.",
                options: [
                    { text: "True", isCorrect: true },
                    { text: "False", isCorrect: false },
                ],
            },
            {
                questionText:
                    "Which of the following improve read query performance in databases? (Select all that apply)",
                type: "multi-select",
                points: 3,
                explanation:
                    "B-Tree indexes and compound indexes speed up reads, while dropping all constraints does not inherently optimize reads.",
                options: [
                    { text: "B-Tree Indexes", isCorrect: true },
                    { text: "Compound Indexes", isCorrect: true },
                    { text: "Query Result Caching", isCorrect: true },
                    { text: "Removing Primary Keys", isCorrect: false },
                ],
            },
        ],
    },
    {
        title: "Computer Networks & Security Essentials",
        description:
            "Challenge yourself on OSI layers, TCP vs UDP, DNS, HTTPS/TLS, and web security fundamentals.",
        category: "Computer Networks",
        difficulty: "hard",
        createdBy: mentorId,
        timeLimitMinutes: 15,
        passingScore: 60,
        maxAttempts: 2,
        shuffleQuestions: true,
        shuffleOptions: true,
        showAnswersAfterSubmit: true,
        isPublished: true,
        tags: ["TCP/IP", "OSI", "TLS", "Security"],
        questions: [
            {
                questionText:
                    "Which OSI model layer is responsible for logical addressing and routing packets between networks?",
                type: "mcq",
                points: 2,
                explanation:
                    "The Network layer (Layer 3) handles IP addressing and packet routing.",
                options: [
                    { text: "Data Link Layer (Layer 2)", isCorrect: false },
                    { text: "Network Layer (Layer 3)", isCorrect: true },
                    { text: "Transport Layer (Layer 4)", isCorrect: false },
                    { text: "Session Layer (Layer 5)", isCorrect: false },
                ],
            },
            {
                questionText:
                    "UDP guarantees reliable, ordered delivery of packets.",
                type: "true-false",
                points: 1,
                explanation:
                    "UDP is connectionless and best-effort; TCP provides reliable ordered delivery.",
                options: [
                    { text: "True", isCorrect: false },
                    { text: "False", isCorrect: true },
                ],
            },
            {
                questionText:
                    "Which default port is used by HTTPS traffic?",
                type: "mcq",
                points: 2,
                explanation:
                    "HTTPS operates over TLS on TCP port 443 by default (HTTP uses port 80).",
                options: [
                    { text: "22", isCorrect: false },
                    { text: "80", isCorrect: false },
                    { text: "443", isCorrect: true },
                    { text: "8080", isCorrect: false },
                ],
            },
            {
                questionText:
                    "Which of the following help mitigate Cross-Site Scripting (XSS) attacks? (Select all that apply)",
                type: "multi-select",
                points: 3,
                explanation:
                    "Output encoding, Content Security Policy (CSP), and HttpOnly cookies protect against XSS impact.",
                options: [
                    { text: "Output Encoding / Escaping", isCorrect: true },
                    { text: "Content Security Policy (CSP)", isCorrect: true },
                    { text: "HttpOnly Cookies", isCorrect: true },
                    { text: "Storing Passwords in Plaintext", isCorrect: false },
                ],
            },
        ],
    },
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to MongoDB for seeding...");

        const userMap = {};
        for (const u of DEMO_USERS) {
            let existing = await User.findOne({ email: u.email });
            if (!existing) {
                existing = await User.create(u);
                console.log(`Created user: ${u.email} (${u.role})`);
            } else {
                existing.isEmailVerified = true;
                existing.isActive = true;
                await existing.save({ validateBeforeSave: false });
                console.log(`User already exists: ${u.email}`);
            }
            userMap[u.role] = existing;
        }

        const mentor = userMap.mentor;
        const student = userMap.user;

        const quizzes = getSampleQuizzes(mentor._id);
        let firstQuiz = null;
        for (const qData of quizzes) {
            let existing = await Quiz.findOne({ title: qData.title });
            if (!existing) {
                existing = await Quiz.create(qData);
                console.log(`Created quiz: ${qData.title}`);
            } else {
                console.log(`Quiz already exists: ${qData.title}`);
            }
            if (!firstQuiz) firstQuiz = existing;
        }

        // Add one sample completed attempt for the demo student so dashboard charts look rich
        if (firstQuiz) {
            const existingAttempt = await Attempt.findOne({
                quiz: firstQuiz._id,
                user: student._id,
            });
            if (!existingAttempt) {
                const answers = firstQuiz.questions.map((q, idx) => {
                    const correctIds = q.options
                        .filter((o) => o.isCorrect)
                        .map((o) => o._id);
                    const gotRight = idx !== 2; // 4 out of 5 right
                    return {
                        questionId: q._id,
                        selectedOptionIds: gotRight
                            ? correctIds
                            : [q.options[0]._id],
                        isCorrect: gotRight,
                        pointsEarned: gotRight ? q.points : 0,
                    };
                });
                const totalPoints = firstQuiz.questions.reduce(
                    (s, q) => s + q.points,
                    0,
                );
                const score = answers.reduce((s, a) => s + a.pointsEarned, 0);
                const percentage = Math.round((score / totalPoints) * 100);
                const now = new Date();
                const startedAt = new Date(now.getTime() - 245 * 1000);

                await Attempt.create({
                    quiz: firstQuiz._id,
                    user: student._id,
                    status: "submitted",
                    startedAt,
                    expiresAt: new Date(
                        startedAt.getTime() +
                            firstQuiz.timeLimitMinutes * 60 * 1000,
                    ),
                    submittedAt: now,
                    questionOrder: firstQuiz.questions.map((q) => q._id),
                    answers,
                    score,
                    totalPoints,
                    percentage,
                    correctCount: answers.filter((a) => a.isCorrect).length,
                    totalQuestions: firstQuiz.questions.length,
                    passed: percentage >= firstQuiz.passingScore,
                    timeTakenSeconds: 245,
                    tabSwitchCount: 0,
                });
                console.log("Created sample completed attempt for student");
            }
        }

        console.log("\nSeed complete! Demo credentials:");
        console.log("  Admin   : admin@quizsystem.edu   / Password@123");
        console.log("  Mentor  : mentor@quizsystem.edu  / Password@123");
        console.log("  Student : student@quizsystem.edu / Password@123");
        process.exit(0);
    } catch (error) {
        console.error("Seed failed:", error);
        process.exit(1);
    }
}

seed();
