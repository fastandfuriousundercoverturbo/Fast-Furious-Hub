import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Star, AlertCircle, Share2, Search, Filter, X } from "lucide-react";
import { cn } from "../lib/utils";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { ShareModal } from "../components/ShareModal";
import Fuse from "fuse.js";

export default function MoviesPage() {
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [hoveredStars, setHoveredStars] = useState<Record<string, number>>({});
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareItem, setShareItem] = useState<{title: string, description: string, image?: string} | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("All");

  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [movieCast, setMovieCast] = useState<any[]>([]);

  const handleMovieClick = async (movie: any) => {
    setSelectedMovie(movie);
    setMovieCast([]);
    try {
      const q = query(collection(db, "crew"), where("filmography", "array-contains", movie.title));
      const castSnapshot = await getDocs(q);
      setMovieCast(castSnapshot.docs.map(d => d.data()));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const storedRatings = localStorage.getItem("fastHubRatings");
    if (storedRatings) {
      try {
        setRatings(JSON.parse(storedRatings));
      } catch (e) {
        console.error("Failed to parse ratings", e);
      }
    }

    const fetchMovies = async () => {
      try {
        const q = query(collection(db, "movies"), orderBy("year", "asc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMovies(data);
      } catch (e) {
        console.error("Error fetching movies: ", e);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  const handleRate = (movieId: string, rating: number, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const newRatings = { ...ratings, [movieId]: rating };
    setRatings(newRatings);
    localStorage.setItem("fastHubRatings", JSON.stringify(newRatings));
  };

  const years = useMemo(() => {
    const uniqueYears = Array.from(new Set(movies.map(m => String(m.year)))).sort();
    return ["All", ...uniqueYears];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    let result = movies;

    if (selectedYear !== "All") {
      result = result.filter(m => String(m.year) === selectedYear);
    }

    if (searchQuery.trim()) {
      const fuse = new Fuse(result, {
        keys: ["title", "plot"],
        threshold: 0.3,
        distance: 100,
      });
      result = fuse.search(searchQuery).map(res => res.item);
    }

    return result;
  }, [movies, searchQuery, selectedYear]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full z-10 relative">
      <div className="mb-12">
        <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif italic text-blue-400 text-lg mb-2"
        >
          The Archive
        </motion.p>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black italic tracking-tighter text-white uppercase leading-none"
        >
          THE <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500">SAGA</span>
        </motion.h1>
      </div>

      <div className="mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between bg-zinc-900/50 p-4 rounded-lg border border-white/5">
        <div className="relative w-full sm:w-96 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
          <input
            type="text"
            placeholder="Search movies by title or plot..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded-md py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full sm:w-auto bg-black/50 border border-white/10 rounded-md py-2.5 pl-4 pr-8 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors appearance-none"
          >
            {years.map(year => (
              <option key={year} value={year}>{year === "All" ? "All Years" : year}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 uppercase tracking-widest font-mono text-xs animate-pulse">
          Loading the archive...
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="text-center py-20 text-gray-500 flex flex-col items-center">
          <AlertCircle className="w-12 h-12 text-blue-500/50 mb-4" />
          <p className="uppercase tracking-widest font-mono text-xs">No movies found matching criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 lg:grid-cols-4 gap-6">
          {filteredMovies.map((movie, i) => (
            <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            onClick={() => handleMovieClick(movie)}
            className="group relative bg-zinc-900 border border-white/5 overflow-hidden rounded hover:border-blue-500/50 transition-all duration-500 cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-blue-500/20 aspect-[2/3]"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10 opacity-80 group-hover:opacity-40 transition-opacity duration-500" />
            <div className="absolute inset-0 bg-blue-500/10 mix-blend-overlay z-10 group-hover:bg-transparent transition-colors duration-500" />
            
            <img 
              src={movie.image} 
              alt={movie.title}
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out opacity-60 group-hover:opacity-100 grayscale group-hover:grayscale-0"
            />

            {/* Rating Stars */}
            <div 
              className={cn(
                "absolute top-3 left-3 z-30 flex gap-0.5 pointer-events-auto bg-black/50 backdrop-blur-sm p-1.5 rounded border border-white/5 transition-opacity duration-300",
                ratings[movie.id] ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              )}
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= (hoveredStars[movie.id] || ratings[movie.id] || 0);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={(e) => handleRate(movie.id, star, e)}
                    onMouseEnter={() => setHoveredStars(prev => ({ ...prev, [movie.id]: star }))}
                    onMouseLeave={() => setHoveredStars(prev => ({ ...prev, [movie.id]: 0 }))}
                    className="p-0.5 focus:outline-none transition-transform hover:scale-125 hover:z-10"
                  >
                    <Star 
                      className={cn(
                        "w-3.5 h-3.5 transition-colors duration-200",
                        isFilled ? "fill-blue-500 text-blue-500" : "text-gray-400/50 hover:text-white"
                      )} 
                    />
                  </button>
                );
              })}
            </div>
            
            <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 items-end">
              <span className="text-[10px] font-bold text-white bg-black/80 px-2 py-1 rounded border border-white/10 shadow-lg tracking-widest group-hover:border-blue-500/50 transition-colors">
                {movie.year}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setShareItem({
                    title: movie.title,
                    description: movie.plot,
                    image: movie.image
                  });
                }}
                className="p-1.5 bg-black/50 hover:bg-blue-500 border border-white/10 rounded-full text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all pointer-events-auto"
                title="Share Movie"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="absolute inset-x-0 bottom-0 p-5 z-20 flex flex-col justify-end pointer-events-none">
              <h3 className="text-xl md:text-2xl font-black italic text-white uppercase mb-2 leading-none group-hover:-translate-y-1 transition-transform duration-500 drop-shadow-md">
                {movie.title}
              </h3>
              
              <div className="h-0 overflow-hidden group-hover:h-[80px] transition-all duration-500 ease-out">
                <div className="mt-2 pt-3 border-t border-white/10">
                  <p className="text-gray-300 text-[10px] leading-relaxed line-clamp-3 font-sans opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 drop-shadow">
                    {movie.plot}
                  </p>
                </div>
              </div>
            </div>

            {/* Play Button Overlay */}
            <div className="absolute inset-0 z-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all duration-500 pointer-events-none">
               <div className="w-14 h-14 rounded-full bg-blue-500/20 border border-blue-400 backdrop-blur-sm flex items-center justify-center shadow-[0_0_25px_rgba(59,130,246,0.5)]">
                 <Play className="w-5 h-5 text-white ml-1" />
               </div>
            </div>
          </motion.div>
          ))}
        </div>
      )}

      {shareItem && (
        <ShareModal
          isOpen={!!shareItem}
          onClose={() => setShareItem(null)}
          title={shareItem.title}
          description={shareItem.description}
          imageUrl={shareItem.image}
        />
      )}

      <AnimatePresence>
        {selectedMovie && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedMovie(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-950 border border-white/10 rounded-xl overflow-hidden max-w-4xl w-full flex flex-col md:flex-row relative my-auto shadow-2xl"
            >
              <button
                onClick={() => setSelectedMovie(null)}
                className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-white/20 rounded-full text-white backdrop-blur-sm transition-colors border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="md:w-1/2 relative">
                <img 
                  src={selectedMovie.image} 
                  alt={selectedMovie.title}
                  className="w-full h-full object-cover md:absolute inset-0 max-h-[40vh] md:max-h-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-zinc-950 via-zinc-950/20 to-transparent pointer-events-none" />
              </div>

              <div className="md:w-1/2 p-6 md:p-10 flex flex-col items-start justify-center relative">
                <div className="flex gap-2 items-center mb-4 text-xs font-bold font-mono tracking-widest uppercase text-blue-400">
                  <span className="border border-blue-500/30 bg-blue-500/10 px-2 py-1 rounded">
                    {selectedMovie.year}
                  </span>
                  <span className="border border-white/10 bg-white/5 py-1 px-2 rounded text-gray-400">
                    Dir: {selectedMovie.director}
                  </span>
                </div>
                
                <h2 className="text-3xl md:text-4xl font-black italic uppercase text-white mb-6 leading-none">
                  {selectedMovie.title}
                </h2>

                <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-8">
                  {selectedMovie.plot}
                </p>

                {movieCast.length > 0 && (
                  <div className="mb-8 w-full">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 border-b border-white/10 pb-2">Featured Crew</h3>
                    <div className="flex flex-wrap gap-2">
                      {movieCast.map(crew => (
                        <span key={crew.id || crew.name} className="px-2 py-1 bg-zinc-900 border border-white/10 rounded-sm text-xs font-mono text-gray-400">
                          {crew.actor} ({crew.name})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-4 w-full mt-auto pt-4 border-t border-white/10">
                  <button 
                    onClick={() => {
                      setShareItem({
                         title: selectedMovie.title,
                         description: selectedMovie.plot,
                         image: selectedMovie.image
                      });
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-3 px-4 rounded font-bold uppercase tracking-wider text-xs transition-colors"
                  >
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white py-3 px-4 rounded font-bold uppercase tracking-wider text-xs transition-colors border border-white/5">
                    <Play className="w-4 h-4 text-white" /> Trailer
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
