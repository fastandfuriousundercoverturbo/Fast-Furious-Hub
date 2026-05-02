import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { MOVIES, CREW } from '../data';
import { motion } from 'motion/react';
import { Trash2, Edit, Plus, DatabaseBackup, Save, X, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'movies' | 'crew' | 'users'>('movies');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, activeTab));
      const fetchedItems = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setItems(fetchedItems);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [activeTab]);

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      for (const m of MOVIES) {
        await setDoc(doc(db, 'movies', m.id.toString()), {
          title: m.title,
          director: "Justin Lin", // default
          year: m.year,
          plot: m.plot,
          image: m.image,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      for (const c of CREW) {
        const docId = c.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
        await setDoc(doc(db, 'crew', docId), {
          ...c,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      fetchItems();
    } catch (e: any) {
      console.error(e);
      alert("Seeding failed! Check the console: " + e.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, activeTab, id));
      setItems(items.filter(item => item.id !== id));
    } catch (e: any) {
      console.error("Delete failed:", e.message);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const id = editingItem.id || Date.now().toString();
      const payload = { ...editingItem };
      delete payload.id;
      
      if (!payload.createdAt) payload.createdAt = serverTimestamp();
      payload.updatedAt = serverTimestamp();

      await setDoc(doc(db, activeTab, id), payload);
      setEditingItem(null);
      fetchItems();
    } catch (e: any) {
      console.error("Save failed:", e.message);
    }
  };

  const handleToggleAdmin = async (userItem: any) => {
    try {
      await updateDoc(doc(db, 'users', userItem.id), {
        isAdmin: !userItem.isAdmin
      });
      setItems(items.map(item => item.id === userItem.id ? { ...item, isAdmin: !userItem.isAdmin } : item));
    } catch (e: any) {
      console.error("Toggle admin failed:", e.message);
    }
  };

  const renderForm = () => {
    if (!editingItem) return null;

    const isMovie = activeTab === 'movies';
    const isCrew = activeTab === 'crew';
    const isUser = activeTab === 'users';
    const fields = isMovie 
      ? ['title', 'director', 'year', 'plot', 'image'] 
      : isCrew
      ? ['name', 'role', 'car', 'quote', 'image', 'actor', 'firstAppearance', 'bio']
      : ['email', 'isAdmin'];

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-zinc-950 border border-white/10 rounded-lg p-6 max-w-2xl w-full my-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold uppercase tracking-widest text-white">
              {editingItem.id ? 'Edit' : 'Add'} {isMovie ? 'Movie' : isCrew ? 'Crew Member' : 'User'}
            </h2>
            <button type="button" onClick={() => setEditingItem(null)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map(field => (
                <div key={field} className={cn("space-y-1", (field === 'plot' || field === 'bio' || field === 'quote') ? 'md:col-span-2' : '')}>
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">{field}</label>
                  {field === 'plot' || field === 'bio' || field === 'quote' ? (
                    <textarea 
                      value={editingItem[field] || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, [field]: e.target.value })}
                      required={!isUser}
                      className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none min-h-[80px]"
                    />
                  ) : field === 'isAdmin' ? (
                    <select
                      value={editingItem[field] ? 'true' : 'false'}
                      onChange={(e) => setEditingItem({ ...editingItem, [field]: e.target.value === 'true' })}
                      className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="false">No</option>
                      <option value="true">Yes</option>
                    </select>
                  ) : (
                    <input 
                      type={field === 'year' ? 'number' : field === 'email' ? 'email' : 'text'}
                      value={editingItem[field] || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, [field]: field === 'year' ? parseInt(e.target.value) : e.target.value })}
                      required={true}
                      disabled={isUser && field === 'email' && !!editingItem.id}
                      className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none disabled:opacity-50"
                    />
                  )}
                </div>
              ))}
            </div>
            
            {isCrew && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Relationships (Comma Separated)</label>
                  <input 
                    type="text"
                    value={(editingItem.relationships || []).join(', ')}
                    onChange={(e) => setEditingItem({ ...editingItem, relationships: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    placeholder="E.g. Letty Ortiz (Wife), Mia Toretto (Sister)"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Vehicles (Comma Separated)</label>
                  <input 
                    type="text"
                    value={(editingItem.vehicles || []).join(', ')}
                    onChange={(e) => setEditingItem({ ...editingItem, vehicles: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    placeholder="E.g. 1970 Dodge Charger R/T, 1993 Mazda RX-7"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Filmography (Comma Separated)</label>
                  <input 
                    type="text"
                    value={(editingItem.filmography || []).join(', ')}
                    onChange={(e) => setEditingItem({ ...editingItem, filmography: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    placeholder="E.g. The Fast and the Furious, Fast Five"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Awards (Comma Separated)</label>
                  <input 
                    type="text"
                    value={(editingItem.awards || []).join(', ')}
                    onChange={(e) => setEditingItem({ ...editingItem, awards: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-zinc-900 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                    placeholder="E.g. MTV Movie Award for Best On-Screen Duo"
                  />
                </div>
              </div>
            )}

            <button type="submit" className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase text-xs tracking-widest rounded flex justify-center items-center gap-2">
              <Save className="w-4 h-4" /> Save Record
            </button>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full z-10 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white uppercase leading-none">
            God's <span className="text-blue-500">Eye</span>
          </h1>
          <p className="text-gray-400 font-mono text-xs uppercase tracking-widest mt-2">
            System Administration Panel
          </p>
        </div>
        
        <button 
          onClick={handleSeedData}
          disabled={seeding}
          className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded hover:bg-red-500/20 uppercase tracking-widest text-[10px] font-bold transition-colors disabled:opacity-50"
        >
          <DatabaseBackup className="w-4 h-4" />
          {seeding ? 'Syncing...' : 'Initialize / Seed Database'}
        </button>
      </div>

      <div className="flex gap-4 border-b border-white/10 mb-8 overflow-x-auto no-scrollbar">
        {(['movies', 'crew', 'users'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-6 py-3 uppercase tracking-widest text-xs font-bold transition-colors whitespace-nowrap",
              activeTab === tab 
                ? "text-blue-400 border-b-2 border-blue-500" 
                : "text-gray-500 hover:text-white"
            )}
          >
            Manage {tab}
          </button>
        ))}
      </div>

      <div className="flex justify-end mb-6">
        <button
          onClick={() => setEditingItem({ 
            relationships: [], 
            vehicles: [],
            filmography: [],
            awards: [],
            isAdmin: false
          })}
          className="flex items-center gap-2 px-4 py-2 bg-white text-black font-bold uppercase text-[10px] tracking-widest rounded hover:bg-blue-500 hover:text-white transition-colors"
        >
          <Plus className="w-4 h-4" /> Add New
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 uppercase tracking-widest font-mono text-xs animate-pulse">
          Retrieving data from secure servers...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-zinc-900/50 border border-white/10 rounded p-4 flex gap-4"
            >
              {activeTab !== 'users' && (
                <div className="w-16 h-24 flex-shrink-0 rounded overflow-hidden bg-zinc-800">
                  <img src={item.image || 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&q=80'} alt={item.title || item.name} className="w-full h-full object-cover grayscale opacity-70" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-bold uppercase tracking-wider truncate mb-1">
                  {item.title || item.name || item.email}
                </h3>
                {activeTab === 'users' ? (
                  <p className="text-[10px] text-gray-500 font-mono tracking-widest truncate">
                    Admin: {item.isAdmin ? 'Yes' : 'No'}
                  </p>
                ) : (
                  <p className="text-[10px] text-gray-500 font-mono tracking-widest truncate">
                    ID: {item.id}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-4">
                  {activeTab === 'users' && (
                    <button 
                      onClick={() => handleToggleAdmin(item)}
                      className={cn(
                        "flex-1 flex justify-center items-center gap-2 px-3 py-1.5 rounded text-[10px] uppercase font-bold transition-colors border",
                        item.isAdmin 
                          ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500 hover:text-white"
                          : "bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500 hover:text-white"
                      )}
                    >
                      <Shield className="w-3 h-3" /> {item.isAdmin ? 'Revoke' : 'Make'} Admin
                    </button>
                  )}
                  <button 
                    onClick={() => setEditingItem(item)}
                    className="flex-1 flex justify-center items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white border border-blue-500/30 rounded text-[10px] uppercase font-bold transition-colors"
                  >
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 rounded transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          {items.length === 0 && (
            <div className="col-span-full border border-dashed border-white/20 rounded p-12 text-center text-gray-500 uppercase tracking-widest text-xs">
              No entries found.
            </div>
          )}
        </div>
      )}

      {renderForm()}
    </div>
  );
}
