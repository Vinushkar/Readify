const BOOKS = [
  {
    id: "b1",
    title: "The Little Prince",
    author: "Antoine de Saint-Exupéry",
    genre: "Fiction",
    image: "Images/little-prince.jpg",
    length: "short",
    pages: 96,
    year: 1943,
    synopsis: "A poetic tale of a young prince who visits planets and learns about love and responsibility.",
    sequels: [],
    reviews: [
      { user: "Ana", rating: 5, comment: "Timeless." },
      { user: "Sam", rating: 4, comment: "Beautifully written." }
    ]
  },
  {
    id: "b2",
    title: "Dune",
    author: "Frank Herbert",
    genre: "Sci-Fi",
    image: "Images/dune.jpg",
    length: "long",
    pages: 688,
    year: 1965,
    synopsis: "An epic tale of politics, religion and ecology on the desert planet Arrakis.",
    sequels: ["Dune Messiah", "Children of Dune"],
    reviews: [{ user: "Lee", rating: 5, comment: "Masterpiece." }]
  },
  {
    id: "b3",
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    image: "Images/hobbit.jpg",
    length: "medium",
    pages: 310,
    year: 1937,
    synopsis: "Bilbo Baggins goes on an unexpected adventure with dwarves to reclaim a homeland.",
    sequels: ["The Lord of the Rings"],
    reviews: [{ user: "Maya", rating: 5, comment: "Fun and warm." }]
  },
  {
    id: "b4",
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Non-Fiction",
    image: "Images/atomic-habits.jpg",
    length: "medium",
    pages: 320,
    year: 2018,
    synopsis: "Practical strategies for forming good habits and breaking bad ones.",
    sequels: [],
    reviews: [{ user: "Tim", rating: 4, comment: "Actionable advice." }]
  },
  {
    id: "b5",
    title: "1984",
    author: "George Orwell",
    genre: "Fiction",
    image: "Images/1984.jpg",
    length: "medium",
    pages: 328,
    year: 1949,
    synopsis: "A dystopian novel set in a totalitarian society ruled by Big Brother, exploring themes of surveillance and control.",
    sequels: [],
    reviews: [
      { user: "John", rating: 5, comment: "Hauntingly relevant." },
      { user: "Emma", rating: 5, comment: "A must-read classic." }
    ]
  },
  {
    id: "b6",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    genre: "Romance",
    image: "Images/pride-prejudice.jpg",
    length: "medium",
    pages: 368,
    year: 1813,
    synopsis: "The story of Elizabeth Bennet and Mr. Darcy navigating societal expectations and their own pride.",
    sequels: [],
    reviews: [
      { user: "Sophie", rating: 5, comment: "Witty and romantic." },
      { user: "Claire", rating: 4, comment: "Timeless love story." }
    ]
  },
  {
    id: "b7",
    title: "The Da Vinci Code",
    author: "Dan Brown",
    genre: "Thriller",
    image: "Images/da-vinci-code.jpg",
    length: "medium",
    pages: 392,
    year: 2003,
    synopsis: "A symbologist uncovers secrets hidden in Leonardo da Vinci's artwork while solving a murder mystery.",
    sequels: ["Angels & Demons", "The Lost Symbol"],
    reviews: [
      { user: "Mike", rating: 4, comment: "Page-turner!" },
      { user: "Lisa", rating: 3, comment: "Entertaining but far-fetched." }
    ]
  },
  {
    id: "b8",
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    genre: "Fantasy",
    image: "Images/harry-potter.jpg",
    length: "medium",
    pages: 309,
    year: 1997,
    synopsis: "An orphaned boy discovers he's a wizard and begins his magical education at Hogwarts.",
    sequels: [
      "Chamber of Secrets",
      "Prisoner of Azkaban",
      "Goblet of Fire",
      "Order of the Phoenix",
      "Half-Blood Prince",
      "Deathly Hallows"
    ],
    reviews: [
      { user: "Alex", rating: 5, comment: "Magical!" },
      { user: "Jordan", rating: 5, comment: "Started my love for reading." }
    ]
  },
  {
    id: "b9",
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Fiction",
    image: "Images/alchemist.jpg",
    length: "short",
    pages: 197,
    year: 1988,
    synopsis: "A shepherd boy travels from Spain to Egypt in search of treasure and discovers the meaning of life.",
    sequels: [],
    reviews: [
      { user: "Nina", rating: 5, comment: "Inspirational." },
      { user: "Carlos", rating: 4, comment: "Beautiful allegory." }
    ]
  },
  {
    id: "b10",
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    genre: "Non-Fiction",
    image: "Images/sapiens.jpg",
    length: "long",
    pages: 464,
    year: 2011,
    synopsis: "A sweeping narrative of human history from the Stone Age to the modern era.",
    sequels: ["Homo Deus", "21 Lessons for the 21st Century"],
    reviews: [
      { user: "David", rating: 5, comment: "Mind-expanding." },
      { user: "Rachel", rating: 4, comment: "Thought-provoking." }
    ]
  },
  {
    id: "b11",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Fiction",
    image: "Images/great-gatsby.jpg",
    length: "short",
    pages: 180,
    year: 1925,
    synopsis: "A mysterious millionaire's pursuit of his lost love in 1920s New York.",
    sequels: [],
    reviews: [
      { user: "Tom", rating: 5, comment: "Beautifully tragic." },
      { user: "Daisy", rating: 4, comment: "Captures an era." }
    ]
  },
  {
    id: "b12",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    genre: "Fiction",
    image: "Images/mockingbird.jpg",
    length: "medium",
    pages: 336,
    year: 1960,
    synopsis: "A young girl witnesses her father defend a Black man accused of a crime in the Deep South.",
    sequels: ["Go Set a Watchman"],
    reviews: [
      { user: "Scout", rating: 5, comment: "Powerful and moving." },
      { user: "Atticus", rating: 5, comment: "Essential reading." }
    ]
  },
  {
    id: "b13",
    title: "The Hunger Games",
    author: "Suzanne Collins",
    genre: "Sci-Fi",
    image: "Images/hunger-games.jpg",
    length: "medium",
    pages: 374,
    year: 2008,
    synopsis: "In a dystopian future, teenagers fight to the death in a televised competition.",
    sequels: ["Catching Fire", "Mockingjay"],
    reviews: [
      { user: "Katniss", rating: 5, comment: "Gripping." },
      { user: "Peeta", rating: 4, comment: "Couldn't put it down." }
    ]
  },
  {
    id: "b14",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    genre: "Non-Fiction",
    image: "Images/thinking-fast-slow.jpg",
    length: "long",
    pages: 499,
    year: 2011,
    synopsis: "Nobel laureate explores the two systems that drive the way we think.",
    sequels: [],
    reviews: [
      { user: "Dan", rating: 5, comment: "Changed how I think." },
      { user: "Amy", rating: 4, comment: "Dense but rewarding." }
    ]
  },
  {
    id: "b15",
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    genre: "Fiction",
    image: "Images/catcher-rye.jpg",
    length: "short",
    pages: 192,
    year: 1951,
    synopsis: "A troubled teenager wanders New York City after being expelled from prep school.",
    sequels: [],
    reviews: [
      { user: "Holden", rating: 4, comment: "Relatable angst." },
      { user: "Phoebe", rating: 3, comment: "Polarizing but iconic." }
    ]
  },
  {
    id: "b16",
    title: "Gone Girl",
    author: "Gillian Flynn",
    genre: "Thriller",
    image: "Images/gone-girl.jpg",
    length: "medium",
    pages: 398,
    year: 2012,
    synopsis: "A wife's disappearance reveals dark secrets in her marriage.",
    sequels: [],
    reviews: [
      { user: "Nick", rating: 5, comment: "Twisted and brilliant." },
      { user: "Amy", rating: 5, comment: "Unputdownable." }
    ]
  },
  {
    id: "b17",
    title: "The Lord of the Rings",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    image: "Images/lotr.jpg",
    length: "long",
    pages: 1178,
    year: 1954,
    synopsis: "An epic quest to destroy an evil ring and save Middle-earth from darkness.",
    sequels: [],
    reviews: [
      { user: "Frodo", rating: 5, comment: "The ultimate fantasy." },
      { user: "Sam", rating: 5, comment: "A masterwork." }
    ]
  },
  {
    id: "b18",
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    genre: "Non-Fiction",
    image: "Images/brief-history-time.jpg",
    length: "short",
    pages: 198,
    year: 1988,
    synopsis: "An accessible guide to cosmology, black holes, and the nature of time.",
    sequels: [],
    reviews: [
      { user: "Neil", rating: 5, comment: "Fascinating." },
      { user: "Carl", rating: 4, comment: "Makes physics approachable." }
    ]
  },
  {
    id: "b19",
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    genre: "Thriller",
    image: "Images/dragon-tattoo.jpg",
    length: "long",
    pages: 465,
    year: 2005,
    synopsis: "A journalist and hacker investigate a decades-old disappearance in Sweden.",
    sequels: ["The Girl Who Played with Fire", "The Girl Who Kicked the Hornets' Nest"],
    reviews: [
      { user: "Mikael", rating: 5, comment: "Gripping mystery." },
      { user: "Lisbeth", rating: 5, comment: "Complex and dark." }
    ]
  },
  {
    id: "b20",
    title: "The Notebook",
    author: "Nicholas Sparks",
    genre: "Romance",
    image: "Images/notebook.jpg",
    length: "short",
    pages: 196,
    year: 1996,
    synopsis: "An elderly man reads their love story to his wife suffering from Alzheimer's.",
    sequels: [],
    reviews: [
      { user: "Noah", rating: 5, comment: "Heartbreaking and beautiful." },
      { user: "Allie", rating: 4, comment: "A tearjerker." }
    ]
  }
];

const GENRES = Array.from(new Set(BOOKS.map(b => b.genre)));
