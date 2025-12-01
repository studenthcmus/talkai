// Script to seed sample shadowing exercises
// Run: node seed-shadowing.js

const exercises = [
  {
    title: "Introduce Yourself",
    description: "Practice introducing yourself in English",
    level: "beginner",
    audioUrl: "https://example.com/audio/intro.mp3", // Replace with real audio URL
    transcript: "Hello, my name is Sarah. I am from New York. I work as a teacher. Nice to meet you.",
    duration: 8,
    tags: ["introduction", "greetings"],
  },
  {
    title: "Ordering Food",
    description: "Learn how to order food at a restaurant",
    level: "beginner",
    audioUrl: "https://example.com/audio/food.mp3",
    transcript: "I would like to order a cheeseburger with fries, please. And a large Coke to drink.",
    duration: 6,
    tags: ["restaurant", "food"],
  },
  {
    title: "Job Interview Question",
    description: "Answer a common interview question",
    level: "intermediate",
    audioUrl: "https://example.com/audio/interview.mp3",
    transcript: "I am passionate about technology and solving complex problems. In my previous role, I led a team that improved efficiency by thirty percent.",
    duration: 10,
    tags: ["interview", "work"],
  },
  {
    title: "Business Presentation",
    description: "Practice delivering a business pitch",
    level: "advanced",
    audioUrl: "https://example.com/audio/presentation.mp3",
    transcript: "Our innovative solution leverages artificial intelligence to streamline workflows and maximize productivity across diverse industries.",
    duration: 12,
    tags: ["business", "presentation"],
  },
];

// To seed: POST to /shadowing/exercises for each exercise
console.log('Sample exercises created:');
console.log(JSON.stringify(exercises, null, 2));
console.log('\nUse Postman or curl to POST these to /shadowing/exercises');
