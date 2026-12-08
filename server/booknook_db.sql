CREATE DATABASE IF NOT EXISTS booknook_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE booknook_db;

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  author VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price INT NOT NULL,
  cover VARCHAR(255) NOT NULL
);

INSERT INTO books (title, author, category, price, cover) VALUES
('The Little Prince', 'Antoine de Saint-Exupéry', 'Fiction', 14500, '/book-photos/Fiction/the-little-prince.jpg'),
('Atomic Habits', 'James Clear', 'Self-help', 18500, '/book-photos/Self-help/atomic-habits.jpg'),
('The Midnight Library', 'Matt Haig', 'Fiction', 16800, '/book-photos/Fiction/midnight-library.jpg'),
('Milk and Honey', 'Rupi Kaur', 'Poetry', 15500, '/book-photos/Poetry/milk-and-honey.jpg'),
('The Psychology of Money', 'Morgan Housel', 'Self-help', 17800, '/book-photos/Self-help/psychology-of-money.jpg'),
('Clean Code', 'Robert C. Martin', 'Technology', 32000, '/book-photos/Technology/clean-code.jpg'),
('Pride and Prejudice', 'Jane Austen', 'Romance', 12900, '/book-photos/Romance/pride-and-prejudice.jpg'),
('Norwegian Wood', 'Haruki Murakami', 'Fiction', 16000, '/book-photos/Fiction/norwegian-wood.jpg');np