export interface Book {
  title: string;
  author: string;
  description: string;
  rating: number; // Out of 5
  coverUrl: string;
}

export const books: Book[] = [
  {
    title: "Clean Architecture",
    author: "Robert C. Martin",
    description:
      "Designing flexible, scalable software with independent, maintainable architecture. It explains SOLID, component principles and the dependency rule, showing how to keep business rules independent of frameworks, databases and the UI.",
    rating: 4.9,
    coverUrl: "/images/books/clean-architecture.jpg",
  },
  {
    title: "Micro Frontends in Action",
    author: "Michael Geers",
    description:
      "Build scalable frontend applications using independent, modular micro frontends. It covers splitting a frontend by team ownership, server- and client-side composition, routing, communication between parts, and keeping performance and design consistent.",
    rating: 4.9,
    coverUrl: "/images/books/microfrontends-in-action.jpg",
  },
  {
    title: "Dive Into Design Patterns",
    author: "Alexander Shvets",
    description:
      "Learn practical design patterns with clear examples and illustrations. It walks through the classic creational, structural and behavioral patterns, with the OOP and SOLID basics behind them and guidance on when each one fits.",
    rating: 4.9,
    coverUrl: "/images/books/dive-into-design-patterns.png",
  },
  {
    title: "Grokking Algorithms",
    author: "Aditya Bhargava",
    description:
      "Understand common algorithms through visual explanations and practical examples. Binary search, recursion, quicksort, hash tables, graph search, Dijkstra's algorithm and dynamic programming are explained with friendly drawings instead of heavy math.",
    rating: 4.9,
    coverUrl: "/images/books/grokking-algorithms.jpg",
  },
  {
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    description:
      "Comprehensive guide to modern JavaScript, programming, and web development. It goes from values and functions to higher-order functions, objects, asynchronous code, the DOM and Node.js, with exercises and small projects along the way.",
    rating: 4.9,
    coverUrl: "/images/books/eloquent-javascript.jpg",
  },
  {
    title: "Architecting Accessibility",
    author: "Christopher Porter",
    description:
      "Learn practical web accessibility through real-world scenarios and examples. It shows how to build accessibility into everyday work, from semantic markup and keyboard support to screen readers, instead of treating it as a final checklist.",
    rating: 4.8,
    coverUrl: "/images/books/architecting-accessibility.png",
  },
  {
    title: "Working Effectively With Legacy Code",
    author: "Michael C. Feathers",
    description: "Safely modify, test, and improve existing legacy codebases. It treats legacy code as code without tests and gives concrete techniques, like seams and characterization tests, for breaking dependencies and getting it under test before changing it.",
    rating: 4.6,
    coverUrl: "/images/books/working-effectively-with-legacy-code.jpg",
  },
  {
    title: "Web Security for Developers",
    author: "Malcolm McDonald",
    description:
      "Protect web applications from common vulnerabilities and security threats. It explains attacks such as XSS, CSRF, SQL injection and session hijacking in plain language, along with the practical defenses developers should build in.",
    rating: 4.6,
    coverUrl: "/images/books/web-security-for-developers.jpg",
  },
  {
    title: "Grokking Data Structures",
    author: "Marcello La Rocca",
    description:
      "Learn essential data structures with intuitive explanations and visuals. Arrays, linked lists, stacks, queues, hash tables, trees, heaps and graphs are compared by their trade-offs, so it's clear which one to reach for.",
    rating: 4.5,
    coverUrl: "/images/books/grokking-data-structures.webp",
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    description:
      "Writing readable, maintainable, and professional code through best practices. It covers meaningful names, small functions, comments, formatting, error handling and unit tests, with case studies that refactor messy code step by step.",
    rating: 4.4,
    coverUrl: "/images/books/clean-code.jpg",
  },
  {
    title: "Data Structures and Algorithms with JavaScript",
    author: "Michael McMillan",
    description:
      "Master DSA concepts using JavaScript implementations and exercises. It implements lists, stacks, queues, linked lists, dictionaries, hashing, sets, binary trees and graphs, then covers sorting and searching algorithms.",
    rating: 4.2,
    coverUrl:
      "/images/books/data-structures-and-algorithms-with-javascript.jpg",
  },
  {
    title: "You Don't Know JS",
    author: "Kyle Simpson",
    description:
      "Deep dive into JavaScript's core concepts and hidden behaviors. The series digs into scope and closures, this and prototypes, types and coercion, and async patterns, explaining how the language really works rather than just how to use it.",
    rating: 4,
    coverUrl: "/images/books/you-dont-know-js.jpg",
  },
];
