import React, { useState } from "react";
import "./App.css";
import Search from "./components/Search";
import { Spinner } from "flowbite-react";
import { useEffect } from "react";
import MovieCard from "./components/MovieCard";
import { useDebounce } from "react-use";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDP_API_KEY;
const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}

const App = () => {
  const [searchTerm, setSetsearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState('');
  const [movieList, setMovieList] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [DebouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchMovies = async (query = '') => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const endpoint = query 
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`
      const response = await fetch(endpoint, API_OPTIONS);
      if(!response){
        throw new Error('Failed to fetch movies');
      }
      const data = await response.json();
      console.log(data);
      if(data.Response === 'False'){
        setErrorMessage(data.Error || 'Failed to fetch Movies');
        setMovieList([]);
        return;
      }
      setMovieList(data.results || []);
      if(query && data.results.length > 0){
        await updateSearchCount(query, data.results[0]);
      }
    } catch(error){
      console.log(`Error fetching movies: ${error}`);
      setErrorMessage('Error fetching Movies. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }

  const loadTrendingMovies = async () => {
    try{
      const movies = await getTrendingMovies();
      console.log(movies);
      setTrendingMovies(movies);
      // console.log(moviees);
    }catch (error){
      console.log(`Error fetching trending Movies: ${error}`);
    }
  }

  useEffect(()=> {
    fetchMovies(DebouncedSearchTerm);
  }, [DebouncedSearchTerm]);

  useEffect(() => {
    loadTrendingMovies()
  }, []);

  useEffect(() => {
    console.log('trendings');
  console.log(trendingMovies);
}, [trendingMovies]);
  return (
    <main>
      <div className="pattern" />
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="Hero Banner" />
          <h1>
            Find<span className="text-gradient"> Movies </span>You'll Enjoy
            Without the Hassle
          </h1>
        </header>
        <Search searchTerm={searchTerm} setSearchTerm={setSetsearchTerm} />
        {trendingMovies.length > 0 && (
          <section className="trending">
            <h2>Trending Movies</h2>
            <ul>
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p>{index + 1}</p>
                  <img src={movie.poster_url} alt={movie.title} />
                </li>
              ))}
            </ul>
          </section>
        )}
         
        <section className="all-movies mt-[40px]">
          <h2>All Movies</h2>
          {isLoading ? (
             <Spinner className="spinner" aria-label="Info spinner example" />
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ) : (
            <ul>
              {movieList.map((movie) => (
                // <p className="text-white" key={movie.id}>{movie.title}</p>
                <MovieCard movie={movie} key={movie.id} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default App;
