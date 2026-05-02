import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Car, User, Calendar, Users, AlertCircle, Share2, Film, Award, Search, Filter } from "lucide-react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import { ShareModal } from "../components/ShareModal";
import Fuse from "fuse.js";

export default function CrewPage() {
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [crew, setCrew] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareItem, setShareItem] = useState<{title: string, description: string, image?: string} | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("All");

  useEffect(() => {
    const fetchCrew = async () => {
      try {
        const q = query(collection(db, "crew"), orderBy("name", "asc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCrew(data);
      } catch (e) {
        console.error("Error fetching crew: ", e);
      } finally {
        setLoading(false);
      }
    };
    fetchCrew();
  }, []);

  const roles = useMemo(() => {
    const uniqueRoles = Array.from(new Set(crew.map(c => c.role))).filter(Boolean).sort();
    return ["All", ...uniqueRoles] as string[];
  }, [crew]);

  const filteredCrew = useMemo(() => {
    let result = crew;

    if (selectedRole !== "All") {
      result = result.filter(c => c.role === selectedRole);
    }

    if (searchQuery.trim()) {
      const fuse = new Fuse(result, {
        keys: ["name", "actor", "bio", "quote", "car"],
        threshold: 0.3,
        distance: 100,
      });
      result = fuse.search(searchQuery).map(res => res.item);
    }

    return result;
  }, [crew, searchQuery, selectedRole]);

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full z-10 relative">
        <div className="mb-16">
          <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif italic text-blue-400 text-lg mb-2"
          >
            Personnel Files
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: -20, skewX: 0 }}
            animate={{ opacity: 1, y: 0, skewX: 0 }}
            className="text-5xl md:text-7xl font-black italic tracking-tighter text-white uppercase leading-none"
          >
            THE <span className="text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-blue-700">FAMILY</span>
          </motion.h1>
        </div>

        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between bg-zinc-900/50 p-4 rounded-lg border border-white/5">
          <div className="relative w-full sm:w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
            <input
              type="text"
              placeholder="Search personnel by name, actor, bio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-md py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full sm:w-auto bg-black/50 border border-white/10 rounded-md py-2.5 pl-4 pr-8 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors appearance-none"
            >
              {roles.map(role => (
                <option key={role} value={role}>{role === "All" ? "All Roles" : role}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500 uppercase tracking-widest font-mono text-xs animate-pulse">
            Accessing secure files...
          </div>
        ) : filteredCrew.length === 0 ? (
          <div className="text-center py-20 text-gray-500 flex flex-col items-center">
            <AlertCircle className="w-12 h-12 text-blue-500/50 mb-4" />
            <p className="uppercase tracking-widest font-mono text-xs">No personnel files found matching criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCrew.map((member, i) => (
              <motion.div
              key={member.name}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              onClick={() => setSelectedMember(member)}
              className="relative group bg-zinc-900/40 rounded border border-white/10 overflow-hidden hover:border-blue-500/50 transition-colors cursor-pointer"
            >
              <div className="aspect-[3/4] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10 opacity-90 group-hover:opacity-40 transition-opacity duration-500" />
                <div className="absolute inset-0 bg-blue-500/10 mix-blend-overlay z-10 group-hover:bg-transparent transition-colors duration-500"></div>

                <img 
                  src={member.image} 
                  alt={member.name}
                  className="w-full h-full object-cover object-center opacity-50 group-hover:opacity-100 transition-opacity duration-500"
                />

                <div className="absolute top-3 right-3 z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setShareItem({
                        title: member.name,
                        description: `Role: ${member.role}. ${member.quote}`,
                        image: member.image
                      });
                    }}
                    className="p-1.5 bg-black/50 hover:bg-blue-500 border border-white/10 rounded-full text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all pointer-events-auto"
                    title="Share Profile"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                <div className="absolute bottom-0 inset-x-0 p-6 z-20 flex flex-col justify-end h-full pointer-events-none">
                  <span className="text-blue-500 font-mono text-[10px] uppercase tracking-widest mb-1 font-bold shadow-sm">
                    // {member.role}
                  </span>
                  <h3 className="text-lg font-bold text-white mb-2 leading-tight shadow-sm">
                    {member.name}
                  </h3>
                  
                  <div className="h-0 overflow-hidden group-hover:h-[130px] transition-all duration-300 ease-out">
                    <div className="mt-2 pt-3 border-t border-white/10">
                      <p className="text-[11px] font-serif italic text-blue-300 drop-shadow-md">
                        "{member.quote}"
                      </p>
                      <p className="text-[10px] text-gray-300 line-clamp-2 mt-2 leading-snug drop-shadow-md font-sans">
                        {member.bio}
                      </p>
                      <p className="text-[9px] uppercase tracking-tighter text-gray-500 mt-2 font-bold drop-shadow-md">
                        Ride: <span className="text-white">{member.car}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
            ))}
          </div>
        )}

        {/* Character Posters Section */}
        {!loading && filteredCrew.length > 0 && (
          <div className="mt-32 border-t border-white/10 pt-16">
            <div className="mb-12">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl md:text-5xl font-black italic tracking-tighter text-white uppercase"
              >
                Character <span className="text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-blue-700">Posters</span>
              </motion.h2>
              <p className="text-gray-400 font-mono text-sm mt-2 uppercase tracking-widest">
                Official Cinematic Artwork
              </p>
            </div>

            <div className="flex overflow-x-auto gap-8 pb-8 custom-scrollbar snap-x snap-mandatory">
              {filteredCrew.map((member, i) => (
                <motion.div
                  key={`poster-${member.name}`}
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex-shrink-0 w-72 md:w-80 rounded-xl overflow-hidden relative aspect-[2/3] snap-center group border border-white/10 hover:border-blue-500/50 transition-colors shadow-2xl"
                >
                  <div className="absolute inset-0 bg-blue-500/20 mix-blend-overlay z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="absolute inset-0 w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
                  
                  {/* Poster Typography */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-end text-center z-20 pointer-events-none">
                     <p className="text-blue-500 font-mono text-[10px] uppercase tracking-[0.2em] font-bold mb-2">
                       {member.role || "The Fast Saga"}
                     </p>
                     <h3 className="text-4xl font-black italic text-white uppercase leading-none drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
                       {member.name.split(' ')[0]}
                       <br/>
                       {member.name.split(' ').slice(1).join(' ')}
                     </h3>
                     <div className="w-12 h-1 bg-blue-500 mx-auto mt-4 mb-3 rounded-full opacity-50" />
                     <p className="text-[9px] text-gray-300 uppercase tracking-widest font-mono drop-shadow-md">
                       Portrayed By {member.actor}
                     </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12 overflow-y-auto"
          >
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/90 backdrop-blur-sm" 
              onClick={() => setSelectedMember(null)}
            />
            
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-5xl bg-[#050505] border border-white/10 rounded-lg shadow-2xl overflow-hidden flex flex-col md:flex-row my-auto z-10"
            >
              <button 
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-white/10 rounded-full text-white backdrop-blur-md transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => setShareItem({
                  title: selectedMember.name,
                  description: selectedMember.bio,
                  image: selectedMember.image
                })}
                className="absolute top-4 right-16 z-20 p-2 bg-black/50 hover:bg-blue-500 rounded-full text-white backdrop-blur-md transition-colors"
                title="Share Profile"
              >
                <Share2 className="w-5 h-5" />
              </button>

              {/* Left Column - Image */}
              <div className="w-full md:w-2/5 h-[300px] md:h-auto relative">
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black to-transparent z-10 md:w-32 md:-right-8" />
                <img 
                  src={selectedMember.image} 
                  alt={selectedMember.name}
                  className="w-full h-full object-cover grayscale opacity-60"
                />
                <div className="absolute bottom-4 left-4 z-20 md:hidden">
                  <span className="text-blue-500 font-mono text-[10px] uppercase tracking-widest font-bold bg-black/80 px-2 py-1 rounded">
                    // {selectedMember.role}
                  </span>
                  <h2 className="text-3xl font-black italic text-white leading-none mt-2">
                    {selectedMember.name}
                  </h2>
                </div>
              </div>

              {/* Right Column - Details */}
              <div className="w-full md:w-3/5 p-6 md:p-10 lg:p-12 flex flex-col max-h-[80vh] overflow-y-auto custom-scrollbar">
                <div className="hidden md:block mb-8">
                  <span className="text-blue-500 font-mono text-xs uppercase tracking-widest font-bold">
                    // {selectedMember.role}
                  </span>
                  <h2 className="text-5xl font-black italic text-white leading-none mt-2 mb-4">
                    {selectedMember.name.toUpperCase()}
                  </h2>
                  <p className="text-xl font-serif italic text-blue-300 border-l-2 border-blue-500 pl-4 py-1">
                    "{selectedMember.quote}"
                  </p>
                </div>

                <div className="space-y-8">
                  {/* Bio */}
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 border-b border-white/10 pb-2">Biography</h4>
                    <p className="text-sm text-gray-300 leading-relaxed font-sans mt-2">
                      {selectedMember.bio}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {/* Meta Stats */}
                    <div className="space-y-4">
                       <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 border-b border-white/10 pb-2">Dossier</h4>
                       
                       <div className="flex items-start gap-3">
                         <div className="p-1.5 bg-white/5 rounded border border-white/10 mt-0.5">
                           <User className="w-3.5 h-3.5 text-blue-400" />
                         </div>
                         <div>
                            <p className="text-[9px] uppercase tracking-wider text-gray-500">Portrayed By</p>
                            <p className="text-sm text-white font-medium">{selectedMember.actor}</p>
                         </div>
                       </div>

                       <div className="flex items-start gap-3">
                         <div className="p-1.5 bg-white/5 rounded border border-white/10 mt-0.5">
                           <Calendar className="w-3.5 h-3.5 text-blue-400" />
                         </div>
                         <div>
                            <p className="text-[9px] uppercase tracking-wider text-gray-500">First Appearance</p>
                            <p className="text-sm text-white font-medium">{selectedMember.firstAppearance}</p>
                         </div>
                       </div>
                    </div>

                    {/* Meta Stats Cont'd */}
                    <div className="space-y-4">
                       <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 border-b border-white/10 pb-2">Associations</h4>
                       
                       <div className="flex items-start gap-3">
                         <div className="p-1.5 bg-white/5 rounded border border-white/10 mt-0.5">
                           <Users className="w-3.5 h-3.5 text-blue-400" />
                         </div>
                         <div>
                            <p className="text-[9px] uppercase tracking-wider text-gray-500">Key Relationships</p>
                            <ul className="text-xs text-white font-medium space-y-1 mt-1">
                                   {selectedMember.relationships.map((rel: string, idx: number) => {
                                     const match = rel.match(/(.*?)\s*\((.*?)\)/);
                                     let relName = rel;
                                     let relLabel = '';
                                     if (match) {
                                       relName = match[1].trim();
                                       relLabel = match[2].trim();
                                     }
                                     const relatedMember = crew.find((c) => c.name === relName);

                                     return (
                                       <li key={idx} className="flex items-start gap-2 text-xs mb-2 items-center">
                                         <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span>
                                         <div className="flex flex-col">
                                           {relLabel && <span className="text-[9px] text-gray-500 uppercase tracking-widest">{relLabel}</span>}
                                           {relatedMember ? (
                                             <button 
                                               onClick={(e) => {
                                                 e.stopPropagation();
                                                 setSelectedMember(relatedMember);
                                               }}
                                               className="text-blue-400 hover:text-blue-300 transition-colors text-left font-bold"
                                             >
                                               {relName}
                                             </button>
                                           ) : (
                                             <span className="text-white font-medium">{relName}</span>
                                           )}
                                         </div>
                                       </li>
                                     );
                                   })}
                            </ul>
                         </div>
                       </div>
                    </div>
                  </div>

                  {/* Vehicles */}
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 border-b border-white/10 pb-2">Notable Vehicles</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      {selectedMember.vehicles?.map((vehicle: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-3 bg-zinc-900/50 border border-white/5 p-3 rounded hover:border-blue-500/30 transition-colors">
                           <Car className="w-4 h-4 text-gray-400" />
                           <span className="text-xs text-white uppercase tracking-wider font-mono">{vehicle}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Filmography and Awards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                     {/* Filmography */}
                     {selectedMember.filmography && selectedMember.filmography.length > 0 && (
                        <div>
                           <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 border-b border-white/10 pb-2">Notable Filmography</h4>
                           <div className="flex flex-col gap-2 mt-3">
                              {selectedMember.filmography.map((film: string, idx: number) => (
                                 <div key={idx} className="flex items-center gap-3 bg-zinc-900/50 border border-white/5 p-2 rounded hover:border-blue-500/30 transition-colors">
                                    <Film className="w-3.5 h-3.5 text-blue-400 mb-auto mt-0.5" />
                                    <span className="text-xs text-white uppercase tracking-wider font-mono">{film}</span>
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}

                     {/* Awards */}
                     {selectedMember.awards && selectedMember.awards.length > 0 && (
                        <div>
                           <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 border-b border-white/10 pb-2">Accolades & Awards</h4>
                           <div className="flex flex-col gap-2 mt-3">
                              {selectedMember.awards.map((award: string, idx: number) => (
                                 <div key={idx} className="flex items-center gap-3 bg-zinc-900/50 border border-white/5 p-2 rounded hover:border-blue-500/30 transition-colors">
                                    <Award className="w-3.5 h-3.5 text-yellow-500 mb-auto mt-0.5" />
                                    <span className="text-xs text-white uppercase tracking-wider font-mono">{award}</span>
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {shareItem && (
        <ShareModal
          isOpen={!!shareItem}
          onClose={() => setShareItem(null)}
          title={shareItem.title}
          description={shareItem.description}
          imageUrl={shareItem.image}
        />
      )}
    </>
  );
}
