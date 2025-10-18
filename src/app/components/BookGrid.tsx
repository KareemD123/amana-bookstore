'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Book } from '../types';
import BookCard from './BookCard'; // Reverting to standard relative path

// The component no longer accepts 'books' as a prop, as it fetches the data internally.
const BookGrid: React.FC = () => {
  // State for holding the book data
  const [books, setBooks] = useState<Book[]>([]);
  // State for managing the loading process
  const [isLoading, setIsLoading] = useState(true);
  // State for handling fetch errors
  const [error, setError] = useState<string | null>(null);

  // Filter and search states remain the same
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  // --- Data Fetching Effect ---
  useEffect(() => {
    const fetchBooks = async () => {
      setIsLoading(true);
      try {
        // Fetch data from the API endpoint
        // NOTE: If your Book type needs an 'id' for the key, ensure your API
        // maps the MongoDB '_id' to an 'id' field before sending the response.
        const response = await fetch('/api/books');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch books: ${response.status} ${response.statusText}`);
        }
        
        const data: Book[] = await response.json();
        setBooks(data);
        setError(null); // Clear any previous error
      } catch (e) {
        console.error("Error fetching books:", e);
        setError('We encountered an error loading the books. Please check your connection and try refreshing.');
        setBooks([]); // Ensure books array is empty on failure
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, []); // Run only once on component mount

  // Memoize featured books to prevent re-calculation on every render
  const featuredBooks = useMemo(() => books.filter(book => book.featured), [books]);

  // Get all unique genres for the filter dropdown
  const genres = useMemo(() => {
    // Ensure `book.genre` is an array for flatMap to work correctly
    const allGenres = books.flatMap(book => book.genre || []);
    // Use Set to get unique genres, then add 'All'
    return ['All', ...Array.from(new Set(allGenres))];
  }, [books]);

  // Filter books based on search query and selected genre
  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      // Assuming Book type guarantees title and author.
      const matchesSearch = 
        (book.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (book.author || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      // Ensure genre exists and is an array before checking
      const matchesGenre = 
        selectedGenre === 'All' || (book.genre || []).includes(selectedGenre);

      return matchesSearch && matchesGenre;
    });
  }, [books, searchQuery, selectedGenre]);

  // --- Render Logic for Loading/Error States ---

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
        <p className="ml-4 text-xl text-gray-600">Loading the bookstore catalog...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center bg-red-100 border border-red-400 text-red-700 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-2">Data Load Error</h2>
        <p>{error}</p>
        <p className="mt-4">Please ensure your MongoDB is running and the `/api/books` endpoint is correctly set up.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Featured Books Section */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Featured Books</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {featuredBooks.map(book => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Search and Filter Controls */}
      <section className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-1/2">
          <input
            type="text"
            placeholder="Search by title or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150 ease-in-out"
          />
        </div>
        <div className="w-full md:w-1/4">
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm transition duration-150 ease-in-out"
          >
            {genres.map(genre => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>
        </div>
      </section>

      {/* All Books Grid */}
      <section>
        <h2 className="text-3xl font-bold text-gray-800 mb-6">All Books</h2>
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredBooks.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-lg py-12">No books found matching your criteria.</p>
        )}
      </section>
    </div>
  );
};

export default BookGrid;
