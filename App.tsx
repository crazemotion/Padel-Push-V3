import React, { useState, useEffect } from 'react';
import { Trophy, RefreshCw, Plus, X, Bell, ShieldCheck, MapPin, Clock, Timer, BarChart3, Users, MessageCircle, Zap, CheckCircle2, Star, Beer, Swords, Handshake, Euro, Map, Trash2, Flag, LogOut, Banknote, CreditCard, Wallet, Crown, ChevronRight, Lock, Minus, Equal, Check, CircleDot, UserPlus, Warehouse, Sun, Grid3X3, BrickWall, Search, PanelLeft, PanelRight, HelpCircle, Hand, CalendarCheck, UserCircle2, MapPinned } from 'lucide-react';
import { CLUBS_VALENCIA, PADEL_LEVELS, INITIAL_MATCHES_DATA, CLUB_ZONE_MAPPING, ZONES, MATCH_DURATIONS } from './constants';
import { Match, UserProfile, ViewState } from './types';
import { MatchCard } from './components/MatchCard';
import { Navigation } from './components/Navigation';

const App: React.FC = () => {
  // State
  const [currentView, setCurrentView] = useState<ViewState>('feed');
  const [matches, setMatches] = useState<Match[]>([]);
  const [user, setUser] = useState<UserProfile>({ 
    name: '', 
    whatsapp: '', 
    notificationsEnabled: true,
    notificationZone: 'Valencia Capital',
    isPremium: false,
    level: PADEL_LEVELS[6], // Default 2.5 equivalent
    reputation: 4.8, // Default High Rep
    matchesPlayed: 12,
    playSide: 'indifferent',
    dominantHand: 'right'
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Join Confirmation Modal State
  const [matchToJoin, setMatchToJoin] = useState<Match | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false); 
  const [joinBringBalls, setJoinBringBalls] = useState(false);
  const [addFriend, setAddFriend] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendLevel, setFriendLevel] = useState(PADEL_LEVELS[6]);

  // Delete Confirmation State
  const [matchToDelete, setMatchToDelete] = useState<number | null>(null);

  // Rating State
  const [matchToRate, setMatchToRate] = useState<Match | null>(null);
  // levelComparison: -1 (Lower), 0 (Equal), 1 (Higher)
  const [ratingScore, setRatingScore] = useState({ respect: 5, levelComparison: 0 });

  // Form State
  const [club, setClub] = useState(CLUBS_VALENCIA[0]);
  const [manualZone, setManualZone] = useState(ZONES[0]);
  const [locationDetail, setLocationDetail] = useState(''); 
  const [level, setLevel] = useState(PADEL_LEVELS[6]); // Default
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('19:00');
  const [duration, setDuration] = useState(90); // Default 90 min
  const [price, setPrice] = useState<string>('5');
  const [matchType, setMatchType] = useState<'competitive' | 'friendly'>('friendly');
  const [genderCategory, setGenderCategory] = useState<'male' | 'female' | 'mixed'>('mixed'); // New State
  const [courtType, setCourtType] = useState<'indoor' | 'outdoor'>('indoor');
  const [wallType, setWallType] = useState<'glass' | 'wall'>('glass');    
  const [preferredPosition, setPreferredPosition] = useState<'right' | 'backhand' | 'indifferent'>('indifferent');
  const [hasBeer, setHasBeer] = useState(false);
  const [hasBalls, setHasBalls] = useState(false);
  const [acceptsCash, setAcceptsCash] = useState(false); 
  const [missingPlayers, setMissingPlayers] = useState(1); 
  const [createAsPremium, setCreateAsPremium] = useState(false); // New: Checkbox for premium creation

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load & Migrate data
  useEffect(() => {
    const savedMatches = localStorage.getItem('padelsos_matches');
    const savedUser = localStorage.getItem('padelsos_user');

    if (savedMatches) {
      let parsedMatches: any[] = JSON.parse(savedMatches);
      // Migration Logic
      const migratedMatches: Match[] = parsedMatches.map(m => ({
        ...m,
        players: Array.isArray(m.players) ? m.players : [m.creator],
        zone: m.zone || CLUB_ZONE_MAPPING[m.club] || 'Valencia Capital',
        price: m.price !== undefined ? m.price : 0,
        matchType: m.matchType || 'friendly',
        genderCategory: m.genderCategory || 'mixed', // Default for migration
        courtType: m.courtType || 'indoor', 
        wallType: m.wallType || 'glass',   
        duration: m.duration || 90,
        hasBeer: m.hasBeer !== undefined ? m.hasBeer : false,
        hasBalls: m.hasBalls !== undefined ? m.hasBalls : false,
        acceptsCash: m.acceptsCash !== undefined ? m.acceptsCash : true,
        isPremium: m.isPremium !== undefined ? m.isPremium : false,
        locationDetail: m.locationDetail || undefined,
        status: m.status || 'Open',
        isRated: m.isRated || false,
        preferredPosition: m.preferredPosition || 'indifferent'
      }));
      setMatches(migratedMatches);
    } else {
      setMatches(INITIAL_MATCHES_DATA as unknown as Match[]);
    }

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser({
        ...parsedUser,
        notificationsEnabled: parsedUser.notificationsEnabled ?? true,
        notificationZone: parsedUser.notificationZone ?? 'Valencia Capital',
        isPremium: parsedUser.isPremium ?? false,
        level: parsedUser.level || PADEL_LEVELS[6],
        reputation: parsedUser.reputation || 4.5,
        matchesPlayed: parsedUser.matchesPlayed || 0,
        playSide: parsedUser.playSide || 'indifferent',
        dominantHand: parsedUser.dominantHand || 'right'
      });
    } else {
      setUser({ 
        name: 'Alex', 
        whatsapp: '+34600123456',
        notificationsEnabled: true,
        notificationZone: 'Valencia Capital',
        isPremium: false,
        level: PADEL_LEVELS[6],
        reputation: 4.8,
        matchesPlayed: 0,
        playSide: 'indifferent',
        dominantHand: 'right'
      });
    }
    setIsLoaded(true);
  }, []);

  // Save data
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('padelsos_matches', JSON.stringify(matches));
    }
  }, [matches, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('padelsos_user', JSON.stringify(user));
    }
  }, [user, isLoaded]);

  // Auto-Finish Logic: Check every minute
  useEffect(() => {
      if (!isLoaded) return;
      const interval = setInterval(() => {
          const now = new Date();
          setMatches(prevMatches => prevMatches.map(m => {
              if (m.status !== 'Open') return m;
              const matchDate = new Date(`${m.date}T${m.time}`);
              const endTime = new Date(matchDate.getTime() + (m.duration * 60000));
              
              if (now > endTime) {
                  return { ...m, status: 'Finished' };
              }
              return m;
          }));
      }, 60000); // Check every 60 seconds

      return () => clearInterval(interval);
  }, [isLoaded]);

  // Helper to extract numeric level
  const parseLevel = (levelStr: string) => {
    return parseFloat(levelStr.split(' ')[0]);
  };

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 4000);
  }

  const openMaps = () => {
      let query = club;
      if (CLUB_ZONE_MAPPING[club] === 'Manual') {
          query = locationDetail || manualZone;
      }
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
      window.open(url, '_blank');
  };

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user.name || !user.whatsapp) {
      alert("Por favor, completa tu perfil antes de publicar un partido.");
      setIsCreateModalOpen(false);
      setCurrentView('profile');
      return;
    }

    let finalZone = '';
    const mappedZone = CLUB_ZONE_MAPPING[club];
    if (mappedZone === 'Manual') {
        finalZone = manualZone;
    } else {
        finalZone = mappedZone;
    }

    const occupiedSlots = 4 - missingPlayers;
    const initialPlayers = [user.name];
    for (let i = 1; i < occupiedSlots; i++) {
        initialPlayers.push(`Amigo ${i}`);
    }

    const newMatch: Match = {
      id: Date.now(),
      club,
      zone: finalZone,
      locationDetail: mappedZone === 'Manual' ? locationDetail : undefined,
      date,
      time,
      duration,
      level,
      price: parseFloat(price) || 0,
      matchType,
      genderCategory,
      courtType,
      wallType,
      hasBeer,
      hasBalls,
      acceptsCash,
      preferredPosition,
      creator: user.name,
      whatsapp: user.whatsapp,
      isPremium: createAsPremium && user.isPremium, // Only if checked AND user is premium
      status: 'Open',
      createdAt: new Date().toISOString(),
      players: initialPlayers
    };

    setMatches([newMatch, ...matches]);
    setIsCreateModalOpen(false);
    
    // Reset fields
    setLocationDetail('');
    setMissingPlayers(1);
    setAcceptsCash(false);
    setCreateAsPremium(false);
    setHasBalls(false);
    setPreferredPosition('indifferent');
    
    if (missingPlayers === 1) {
        const randomCount = Math.floor(Math.random() * 15) + 5;
        showToast(`🔔 Falta 1: Notificando a ${randomCount} jugadores de ${finalZone}...`);
    } else {
        showToast(`✅ Partido publicado. Buscando ${missingPlayers} jugadores.`);
    }
  };

  const onRequestDelete = (matchId: number) => {
    setMatchToDelete(matchId);
  };

  // 3-Hour Cancellation Rule Logic
  const handleLeaveMatch = (match: Match) => {
    const matchDateTime = new Date(`${match.date}T${match.time}`);
    const now = new Date();
    
    // Calculate difference in hours
    const diffInMs = matchDateTime.getTime() - now.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours > 3) {
        // Safe to cancel automatically
        if (confirm('¿Estás seguro de que quieres cancelar tu plaza?')) {
            setMatches(prev => prev.map(m => {
                if (m.id === match.id) {
                    return { ...m, players: m.players.filter(p => !p.startsWith(user.name)) }; // Filter user AND their guests if any
                }
                return m;
            }));
            showToast("👋 Has salido del partido correctamente.");
        }
    } else {
        // Late cancellation - Direct to WhatsApp
        const cleanNumber = match.whatsapp.replace(/\D/g, ''); 
        const message = `Hola ${match.creator}, soy ${user.name}. Lo siento mucho pero tengo un imprevisto y no puedo ir al partido de las ${match.time} en ${match.club}. ¿Podemos gestionarlo?`;
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
        
        if (confirm('⚠️ Faltan menos de 3 horas.\n\nPor respeto a los compañeros, debes avisar al organizador para salir.\n\n¿Abrir WhatsApp?')) {
             window.open(whatsappUrl, '_blank');
        }
    }
  };

  const confirmDeleteMatch = () => {
    if (matchToDelete !== null) {
      setMatches(matches.filter(m => m.id !== matchToDelete));
      setMatchToDelete(null);
      showToast("🗑️ Partido cancelado y eliminado.");
    }
  };

  const handleJoinRequest = (match: Match) => {
    if (!user.name || !user.whatsapp) {
      alert("Configura tu perfil antes de unirte.");
      setCurrentView('profile');
      return;
    }
    setMatchToJoin(match);
    setJoinBringBalls(false);
    setAddFriend(false);
    setFriendName('');
  };

  const confirmJoinMatch = (paymentMethod: 'card' | 'cash') => {
    if (!matchToJoin) return;
    
    // Validate friend level if adding friend
    let playersToAdd = [user.name];
    
    if (addFriend) {
        if (!friendName) {
            alert("Introduce el nombre de tu amigo.");
            return;
        }
        
        const mLevel = parseLevel(matchToJoin.level);
        const fLevel = parseLevel(friendLevel);
        const diff = Math.abs(mLevel - fLevel);

        if (diff > 0.25) {
             alert(`⚠️ Nivel dispar. Solicitud enviada al creador para que acepte a ${friendName}. Tú has sido añadido.`);
             // Only add user for now in this logic sim, usually would pend approval
        } else {
             playersToAdd.push(`${user.name} (Amigo: ${friendName})`);
        }
    }

    setIsProcessingPayment(true);
    
    setTimeout(() => {
      setMatches(matches.map(m => {
        if (m.id === matchToJoin.id) {
            // Update balls status if user brings them
            const updatedBalls = m.hasBalls || joinBringBalls;
            return { ...m, players: [...m.players, ...playersToAdd], hasBalls: updatedBalls };
        }
        return m;
      }));
      setIsProcessingPayment(false);
      setMatchToJoin(null);
      
      const methodText = paymentMethod === 'card' ? "Pago realizado" : "Pago en mano confirmado";
      showToast(`🎉 ¡Apuntado! ${methodText}.`);
    }, 1500);
  };

  // Rating Logic
  const handleRating = (match: Match) => {
      setMatchToRate(match);
      setRatingScore({ respect: 5, levelComparison: 0 });
  };

  const submitRating = () => {
      if (!matchToRate) return;

      // Update User Stats (Simulation)
      setUser(prev => ({
          ...prev,
          matchesPlayed: prev.matchesPlayed + 1,
          reputation: Math.min(5, prev.reputation + 0.05) // Increment rep
      }));

      // Mark match as rated by this user (locally)
      setMatches(matches.map(m => m.id === matchToRate.id ? { ...m, isRated: true } : m));
      
      setMatchToRate(null);
      showToast("🌟 ¡Gracias por tu valoración!");
  };

  // --- RENDERERS ---

  const renderFeed = () => {
    // Sort: Premium first, then by Date/Time
    const sortedMatches = [...matches]
        .filter(m => m.status === 'Open')
        .sort((a, b) => {
            if (a.isPremium && !b.isPremium) return -1;
            if (!a.isPremium && b.isPremium) return 1;
            return new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime();
        });

    return (
      <div className="pb-20 pt-4 px-4">
        <div className="flex justify-between items-center mb-6 sticky top-0 bg-[#f3f4f6] z-10 py-2">
            <div>
                <h1 className="text-2xl font-black italic tracking-tighter text-gray-900">PADEL PUSH</h1>
                <p className="text-xs text-gray-500 font-medium">Tu cuarto jugador, al instante.</p>
            </div>
            {/* Notification Bell (Visual Only) */}
            <div className="relative">
                <Bell className="w-6 h-6 text-gray-700" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#f3f4f6]"></span>
            </div>
        </div>

        {sortedMatches.length === 0 ? (
          <div className="text-center py-10 opacity-50">
            <Trophy className="w-16 h-16 mx-auto mb-2 text-gray-400" />
            <p>No hay partidos disponibles.</p>
            <p className="text-sm">¡Sé el primero en crear uno!</p>
          </div>
        ) : (
          sortedMatches.map(match => (
            <MatchCard 
                key={match.id} 
                match={match} 
                currentUserName={user.name}
                onJoinRequest={handleJoinRequest}
                onDelete={onRequestDelete}
                onLeave={handleLeaveMatch}
            />
          ))
        )}

        {/* FAB: Floating Action Button */}
        <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="fixed bottom-20 right-4 bg-black text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-30"
        >
            <Plus className="w-8 h-8" />
        </button>
      </div>
    );
  };

  const renderActive = () => {
      const myMatches = matches.filter(m => m.players.includes(user.name) || m.creator === user.name);
      const upcoming = myMatches.filter(m => m.status === 'Open');
      const history = myMatches.filter(m => m.status === 'Finished' || m.status === 'Closed');

      return (
          <div className="pb-20 pt-6 px-4">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <CalendarCheck className="w-6 h-6" />
                  Mis Partidos
              </h2>

              {myMatches.length === 0 && (
                  <div className="text-center py-10 text-gray-400">
                      <p>Aún no tienes partidos.</p>
                  </div>
              )}

              {upcoming.length > 0 && (
                  <div className="mb-6">
                      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">Próximos</h3>
                      {upcoming.map(match => (
                        <MatchCard 
                            key={match.id} 
                            match={match} 
                            currentUserName={user.name}
                            onJoinRequest={() => {}} // No join needed
                            onDelete={onRequestDelete}
                            onLeave={handleLeaveMatch}
                        />
                      ))}
                  </div>
              )}

              {history.length > 0 && (
                  <div>
                      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">Historial</h3>
                      {history.map(match => (
                        <MatchCard 
                            key={match.id} 
                            match={match} 
                            currentUserName={user.name}
                            onJoinRequest={() => {}}
                            onRate={handleRating}
                        />
                      ))}
                  </div>
              )}
          </div>
      );
  };

  const renderProfile = () => (
    <div className="pb-20 pt-6 px-4">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center text-3xl shadow-inner relative">
            {user.isPremium && (
                <div className="absolute -top-1 -right-1 bg-amber-400 text-white p-1.5 rounded-full border-2 border-white">
                    <Crown className="w-3 h-3 fill-current" />
                </div>
            )}
            🎾
        </div>
        <div>
          <h2 className="text-2xl font-bold">{user.name || 'Usuario'}</h2>
          <p className="text-gray-500 text-sm">{user.whatsapp || 'Sin WhatsApp'}</p>
          <div className="flex items-center gap-2 mt-1">
               <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-bold text-gray-600">
                   {user.matchesPlayed} Partidos
               </span>
               <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-bold border border-blue-100">
                   Nivel {parseLevel(user.level)}
               </span>
          </div>
        </div>
      </div>

      {/* Basic Info Form */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
        <h3 className="font-bold mb-3 flex items-center gap-2">
            <UserCircle2 className="w-5 h-5 text-gray-400" />
            Datos Personales
        </h3>
        <div className="space-y-3">
            <div>
                <label className="text-xs font-semibold text-gray-500">Nombre Visible</label>
                <input 
                    type="text" 
                    value={user.name}
                    onChange={e => setUser({...user, name: e.target.value})}
                    className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900"
                />
            </div>
            <div>
                <label className="text-xs font-semibold text-gray-500">WhatsApp (con prefijo)</label>
                <input 
                    type="text" 
                    value={user.whatsapp}
                    onChange={e => setUser({...user, whatsapp: e.target.value})}
                    className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900"
                />
            </div>
        </div>
      </div>

       {/* Player Profile */}
       <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
        <h3 className="font-bold mb-3 flex items-center gap-2">
            <Swords className="w-5 h-5 text-gray-400" />
            Perfil de Jugador
        </h3>
        <div className="space-y-4">
             {/* Level Selector */}
             <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">Tu Nivel Aproximado</label>
                <select 
                    value={user.level} 
                    onChange={(e) => setUser({...user, level: e.target.value})}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900"
                >
                    {PADEL_LEVELS.map(l => (
                        <option key={l} value={l}>{l}</option>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">Lado de Juego</label>
                    <select 
                        value={user.playSide} 
                        onChange={(e) => setUser({...user, playSide: e.target.value as any})}
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900"
                    >
                        <option value="right">Derecha</option>
                        <option value="backhand">Revés</option>
                        <option value="indifferent">Indiferente</option>
                    </select>
                 </div>
                 <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">Mano Dominante</label>
                    <select 
                        value={user.dominantHand} 
                        onChange={(e) => setUser({...user, dominantHand: e.target.value as any})}
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900"
                    >
                        <option value="right">Diestro</option>
                        <option value="left">Zurdo</option>
                    </select>
                 </div>
            </div>
        </div>
      </div>

      {/* Reputation Card */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
          <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-gray-400" />
                  Reputación
              </h3>
              <span className="text-xl font-bold text-amber-500 flex items-center">
                  {user.reputation.toFixed(1)} <Star className="w-4 h-4 ml-1 fill-current" />
              </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2">
            <div className="bg-amber-400 h-2.5 rounded-full" style={{ width: `${(user.reputation / 5) * 100}%` }}></div>
          </div>
          <p className="text-xs text-gray-400">Basado en valoraciones de respeto y puntualidad.</p>
      </div>

      {/* Membership Section */}
      <h3 className="font-bold mb-3 flex items-center gap-2 mt-6">
        <Wallet className="w-5 h-5 text-gray-400" />
        Membresía
      </h3>
      
      <div className="space-y-3 mb-8">
        {/* FREE PLAN */}
        <div className={`p-4 rounded-xl border relative ${!user.isPremium ? 'bg-gray-50 border-green-500 ring-1 ring-green-500' : 'bg-white border-gray-200 opacity-60'}`}>
             {!user.isPremium && (
                 <div className="absolute top-3 right-3 text-green-600">
                     <CheckCircle2 className="w-5 h-5" />
                 </div>
             )}
             <div className="flex items-center gap-2 mb-2">
                 <div className="bg-gray-200 p-1.5 rounded-md">
                     <UserCircle2 className="w-4 h-4 text-gray-600" />
                 </div>
                 <span className="font-bold text-gray-800">Plan Básico (Gratis)</span>
             </div>
             <ul className="space-y-2 mt-3">
                 <li className="flex items-start text-xs text-gray-600">
                     <Clock className="w-3.5 h-3.5 mr-2 text-orange-500 shrink-0 mt-0.5" />
                     <span>Alertas con <strong>5 min de retraso</strong></span>
                 </li>
                 <li className="flex items-start text-xs text-gray-600">
                     <Check className="w-3.5 h-3.5 mr-2 text-green-500 shrink-0 mt-0.5" />
                     <span>Crear y unirse a partidos</span>
                 </li>
                 <li className="flex items-start text-xs text-gray-600">
                    <Minus className="w-3.5 h-3.5 mr-2 text-gray-400 shrink-0 mt-0.5" />
                    <span>Sin destacados ni estadísticas avanzadas</span>
                 </li>
             </ul>
        </div>

        {/* PREMIUM PLAN */}
        <div className={`p-4 rounded-xl border relative overflow-hidden ${user.isPremium ? 'bg-gradient-to-br from-gray-900 to-black text-white border-amber-400 shadow-lg' : 'bg-white border-gray-200'}`}>
             {user.isPremium && (
                 <div className="absolute top-0 right-0 bg-amber-400 text-black text-[10px] font-bold px-3 py-1 rounded-bl-lg">
                     ACTIVO
                 </div>
             )}
             <div className="flex items-center gap-2 mb-2">
                 <div className={`p-1.5 rounded-md ${user.isPremium ? 'bg-amber-400 text-black' : 'bg-amber-100 text-amber-700'}`}>
                     <Crown className="w-4 h-4" />
                 </div>
                 <span className={`font-bold ${user.isPremium ? 'text-white' : 'text-gray-900'}`}>Plan Premium</span>
             </div>
             
             <ul className={`space-y-2 mt-3 ${user.isPremium ? 'text-gray-300' : 'text-gray-600'}`}>
                 <li className="flex items-start text-xs">
                     <Zap className="w-3.5 h-3.5 mr-2 text-amber-400 shrink-0 mt-0.5" />
                     <span className={user.isPremium ? 'text-white font-medium' : ''}>Alertas <strong>Instantáneas</strong> (Push)</span>
                 </li>
                 <li className="flex items-start text-xs">
                     <Star className="w-3.5 h-3.5 mr-2 text-amber-400 shrink-0 mt-0.5" />
                     <span className={user.isPremium ? 'text-white font-medium' : ''}>Destacar tus partidos (Siempre arriba)</span>
                 </li>
                 <li className="flex items-start text-xs">
                     <Banknote className="w-3.5 h-3.5 mr-2 text-amber-400 shrink-0 mt-0.5" />
                     <span>Descuentos en fees de gestión</span>
                 </li>
             </ul>

             {!user.isPremium && (
                 <button 
                    onClick={() => setUser({...user, isPremium: true})}
                    className="w-full mt-4 bg-black text-white py-2 rounded-lg text-sm font-bold shadow-md active:scale-95 transition-transform"
                 >
                     Suscribirse (4.99€/mes)
                 </button>
             )}
             
             {user.isPremium && (
                 <button 
                    onClick={() => setUser({...user, isPremium: false})}
                    className="w-full mt-4 bg-gray-800 text-gray-400 py-2 rounded-lg text-xs font-medium hover:text-white transition-colors"
                 >
                     Gestionar Suscripción
                 </button>
             )}
        </div>
      </div>
      
      {/* Alert Settings */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-20">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold flex items-center gap-2">
                <Bell className="w-5 h-5 text-gray-400" />
                Alertas
            </h3>
            <label className="relative inline-flex items-center cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={user.notificationsEnabled}
                    onChange={e => setUser({...user, notificationsEnabled: e.target.checked})}
                    className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
            </label>
        </div>
        {user.notificationsEnabled && (
            <div>
                <label className="text-xs font-semibold text-gray-500 block mb-2">Zona Principal</label>
                <select 
                    value={user.notificationZone}
                    onChange={e => setUser({...user, notificationZone: e.target.value})}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900"
                >
                    {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                </select>
                <p className="text-[10px] text-gray-400 mt-2">
                    {user.isPremium ? "⚡ Recibirás notificaciones instantáneas de partidos en esta zona." : "⏰ Recibirás notificaciones con 5 min de retraso en esta zona."}
                </p>
            </div>
        )}
      </div>
    </div>
  );

  // --- MODALS ---

  const renderCreateModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden animate-slide-up">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100 shrink-0 bg-white z-10">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Plus className="w-5 h-5" /> Publicar Partido
          </h2>
          <button onClick={() => setIsCreateModalOpen(false)} className="bg-gray-100 p-2 rounded-full hover:bg-gray-200">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="overflow-y-auto p-4 space-y-4 no-scrollbar pb-20">
          
           {/* Club & Zone */}
           <div className="space-y-3">
              <div className="flex gap-2 items-end">
                 <div className="flex-1">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Club / Ubicación</label>
                     <select 
                        value={club} onChange={e => setClub(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-medium text-sm text-gray-900 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                     >
                        {CLUBS_VALENCIA.map(c => <option key={c} value={c}>{c}</option>)}
                     </select>
                 </div>
                 <div className="w-12">
                     <button type="button" onClick={openMaps} className="w-full h-[42px] bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 hover:bg-blue-100 transition-colors">
                        <MapPinned className="w-5 h-5" />
                     </button>
                 </div>
              </div>

              {/* Dynamic Zone/Location Fields */}
              {CLUB_ZONE_MAPPING[club] === 'Manual' && (
                  <div className="grid grid-cols-1 gap-3 animate-fade-in">
                      <select 
                        value={manualZone} onChange={e => setManualZone(e.target.value)}
                        className="w-full p-2.5 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-gray-900"
                      >
                        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                      </select>
                      <input 
                        type="text" 
                        placeholder="Dirección exacta, Calle, Urbanización..."
                        value={locationDetail}
                        onChange={e => setLocationDetail(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400"
                      />
                  </div>
              )}
           </div>

           {/* Date & Time Row */}
           <div className="grid grid-cols-2 gap-3">
              <div>
                 <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Fecha</label>
                 <div className="relative">
                    <input 
                        type="date" 
                        value={date} onChange={e => setDate(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 font-medium"
                    />
                 </div>
              </div>
              <div>
                 <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Hora</label>
                 <div className="relative">
                    <input 
                        type="time" 
                        value={time} onChange={e => setTime(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 font-medium"
                    />
                 </div>
              </div>
           </div>

           {/* High Contrast Toggles Section */}
           <div className="space-y-4 py-2">
                {/* Gender Category */}
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Categoría</label>
                     <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button 
                            type="button" 
                            onClick={() => setGenderCategory('mixed')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${genderCategory === 'mixed' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                        >
                            Mixto
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setGenderCategory('male')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${genderCategory === 'male' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                        >
                            Masculino
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setGenderCategory('female')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${genderCategory === 'female' ? 'bg-pink-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                        >
                            Femenino
                        </button>
                     </div>
                </div>

                {/* Court & Wall */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Pista</label>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                            <button 
                                type="button" 
                                onClick={() => setCourtType('indoor')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${courtType === 'indoor' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Indoor
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setCourtType('outdoor')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${courtType === 'outdoor' ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Outdoor
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Pared</label>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                             <button 
                                type="button" 
                                onClick={() => setWallType('glass')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${wallType === 'glass' ? 'bg-cyan-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Cristal
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setWallType('wall')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${wallType === 'wall' ? 'bg-gray-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Muro
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mode */}
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Modo de juego</label>
                     <div className="flex bg-gray-100 p-1 rounded-xl">
                         <button 
                             type="button" 
                             onClick={() => setMatchType('friendly')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${matchType === 'friendly' ? 'bg-yellow-400 text-black shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <Handshake className="w-3.5 h-3.5" /> Amistoso
                         </button>
                         <button 
                             type="button" 
                             onClick={() => setMatchType('competitive')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${matchType === 'competitive' ? 'bg-orange-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <Swords className="w-3.5 h-3.5" /> Competitivo
                         </button>
                     </div>
                </div>
                
                {/* Position Needed */}
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Posición Buscada</label>
                     <div className="flex bg-gray-100 p-1 rounded-xl">
                         <button 
                             type="button" 
                             onClick={() => setPreferredPosition('right')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all ${preferredPosition === 'right' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <PanelRight className="w-3.5 h-3.5" /> Derecha
                         </button>
                         <button 
                             type="button" 
                             onClick={() => setPreferredPosition('indifferent')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all ${preferredPosition === 'indifferent' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <HelpCircle className="w-3.5 h-3.5" /> Indif.
                         </button>
                         <button 
                             type="button" 
                             onClick={() => setPreferredPosition('backhand')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all ${preferredPosition === 'backhand' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <PanelLeft className="w-3.5 h-3.5" /> Revés
                         </button>
                     </div>
                </div>
           </div>

           {/* Level & Slots & Duration - Compact Grid */}
           <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Nivel</label>
                     <select 
                        value={level} onChange={e => setLevel(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 truncate"
                     >
                        {PADEL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                     </select>
                </div>
                <div className="col-span-1">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Huecos</label>
                     <div className="flex bg-gray-100 rounded-xl overflow-hidden h-[42px]">
                         {[1, 2, 3].map(num => (
                             <button
                                key={num}
                                type="button"
                                onClick={() => setMissingPlayers(num)}
                                className={`flex-1 font-bold text-sm transition-colors ${missingPlayers === num ? 'bg-black text-white' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 {num}
                             </button>
                         ))}
                     </div>
                </div>
           </div>

           <div className="grid grid-cols-2 gap-3">
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Duración</label>
                     <select 
                        value={duration} onChange={e => setDuration(Number(e.target.value))}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                     >
                        {MATCH_DURATIONS.map(d => <option key={d} value={d}>{d} min</option>)}
                     </select>
                </div>
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Precio / Pers</label>
                     <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
                        <input 
                            type="number" step="0.5"
                            value={price} onChange={e => setPrice(e.target.value)}
                            className="w-full p-2.5 pl-8 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900"
                        />
                     </div>
                </div>
           </div>

           {/* Extras Row (Balls, Beer, Cash) */}
           <div className="flex flex-wrap gap-2 pt-1">
               <button 
                   type="button" 
                   onClick={() => setHasBalls(!hasBalls)}
                   className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${hasBalls ? 'bg-green-50 border-green-300 text-green-700' : 'bg-white border-gray-200 text-gray-400'}`}
               >
                   <CircleDot className="w-4 h-4" /> ¿Tenéis bolas?
               </button>
               <button 
                   type="button" 
                   onClick={() => setHasBeer(!hasBeer)}
                   className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${hasBeer ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-white border-gray-200 text-gray-400'}`}
               >
                   <Beer className="w-4 h-4" /> Cerveza Post-Partido
               </button>
           </div>
           
           <div className="flex gap-2">
                <button 
                   type="button" 
                   onClick={() => setAcceptsCash(!acceptsCash)}
                   className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${acceptsCash ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-gray-200 text-gray-400'}`}
                >
                   <Banknote className="w-4 h-4" /> Aceptar Pago en Mano
               </button>
           </div>
           
           {/* Premium Checkbox */}
           <div className={`flex items-center p-3 rounded-xl border transition-colors ${user.isPremium ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200 opacity-75'}`}>
               <input 
                  type="checkbox" 
                  checked={createAsPremium}
                  onChange={e => setCreateAsPremium(e.target.checked)}
                  disabled={!user.isPremium}
                  className="w-5 h-5 text-amber-500 rounded focus:ring-amber-500 border-gray-300"
               />
               <div className="ml-3 flex-1">
                   <div className="flex items-center gap-1">
                       <span className={`text-sm font-bold ${user.isPremium ? 'text-gray-900' : 'text-gray-500'}`}>Destacar Partido (Premium)</span>
                       <Crown className="w-3.5 h-3.5 text-amber-500 fill-current" />
                   </div>
                   {!user.isPremium && <p className="text-[10px] text-gray-500">Suscríbete para usar esta función.</p>}
               </div>
           </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-white z-20 shrink-0 pb-safe">
            <button 
                onClick={handleCreateMatch}
                className="w-full bg-black text-white font-bold py-3.5 rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
                <Zap className="w-5 h-5 fill-current" />
                LANZAR ALERTA
            </button>
        </div>
      </div>
    </div>
  );

  const renderJoinModal = () => {
    if (!matchToJoin) return null;
    const matchPrice = addFriend ? matchToJoin.price * 2 : matchToJoin.price;

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden">
           
           {/* Header */}
           <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-8 h-8 text-black fill-current" />
              </div>
              <h2 className="text-xl font-black text-gray-900">¿Te apuntas?</h2>
              <p className="text-sm text-gray-500 mt-1">{matchToJoin.club}</p>
              <div className="inline-flex items-center gap-1 mt-2 bg-gray-100 px-3 py-1 rounded-full text-xs font-bold text-gray-700">
                  <Clock className="w-3 h-3" /> {matchToJoin.time}
                  <span className="mx-1">•</span>
                  <Euro className="w-3 h-3" /> {matchPrice} Total
              </div>
           </div>

           {/* Bring Balls Toggle */}
           {!matchToJoin.hasBalls && (
               <div className="mb-4">
                   <button 
                      onClick={() => setJoinBringBalls(!joinBringBalls)}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${joinBringBalls ? 'bg-green-50 border-green-300 text-green-700' : 'bg-white border-gray-200 text-gray-400'}`}
                   >
                       <CircleDot className="w-4 h-4" /> {joinBringBalls ? '¡Yo llevo bolas!' : 'No tengo bolas'}
                   </button>
               </div>
           )}

           {/* Add Friend Section */}
           {(4 - matchToJoin.players.length) >= 2 && (
               <div className="mb-6 bg-gray-50 p-3 rounded-xl border border-gray-100">
                   <div className="flex items-center justify-between mb-2">
                       <span className="text-xs font-bold text-gray-700 flex items-center gap-1">
                           <UserPlus className="w-3.5 h-3.5" /> Añadir Amigo (+{matchToJoin.price}€)
                       </span>
                       <input 
                          type="checkbox"
                          checked={addFriend}
                          onChange={e => setAddFriend(e.target.checked)}
                          className="w-4 h-4 rounded text-black focus:ring-black"
                       />
                   </div>
                   
                   {addFriend && (
                       <div className="space-y-2 mt-2 animate-slide-down">
                           <input 
                              type="text"
                              placeholder="Nombre del amigo"
                              value={friendName}
                              onChange={e => setFriendName(e.target.value)}
                              className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs"
                           />
                           <select 
                              value={friendLevel}
                              onChange={e => setFriendLevel(e.target.value)}
                              className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs"
                           >
                              {PADEL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                           </select>
                           <p className="text-[10px] text-gray-400 leading-tight">
                               Si el nivel difiere más de 0.25, el creador deberá aprobarlo.
                           </p>
                       </div>
                   )}
               </div>
           )}

           {/* Action Buttons */}
           <div className="space-y-3">
               <button 
                  onClick={() => confirmJoinMatch('card')}
                  disabled={isProcessingPayment}
                  className="w-full bg-black text-white font-bold py-3 rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
               >
                  {isProcessingPayment ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Pagar {matchPrice}€ (App)
                      </>
                  )}
               </button>

               {matchToJoin.acceptsCash && (
                   <button 
                      onClick={() => confirmJoinMatch('cash')}
                      disabled={isProcessingPayment}
                      className="w-full bg-emerald-50 text-emerald-700 font-bold py-3 rounded-xl border border-emerald-200 active:scale-95 transition-transform flex items-center justify-center gap-2"
                   >
                      <Banknote className="w-4 h-4" />
                      Pagar en Mano
                   </button>
               )}

               <button 
                  onClick={() => setMatchToJoin(null)}
                  className="w-full bg-white text-gray-500 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors"
               >
                  Cancelar
               </button>
           </div>

           <p className="text-[10px] text-gray-400 text-center mt-4">
               Al unirte aceptas las normas de la comunidad.
           </p>
        </div>
      </div>
    );
  };

  const renderDeleteModal = () => {
      if (matchToDelete === null) return null;
      return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trash2 className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">¿Cancelar Partido?</h3>
                  <p className="text-sm text-gray-500 mb-6">
                      Esta acción no se puede deshacer. Se eliminará el partido y se notificará a los jugadores.
                  </p>
                  <div className="flex gap-3">
                      <button 
                          onClick={() => setMatchToDelete(null)}
                          className="flex-1 py-3 font-bold text-gray-600 bg-gray-100 rounded-xl"
                      >
                          Volver
                      </button>
                      <button 
                          onClick={confirmDeleteMatch}
                          className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl shadow-lg active:scale-95 transition-transform"
                      >
                          Sí, Eliminar
                      </button>
                  </div>
              </div>
          </div>
      );
  };

  const renderRateModal = () => {
    if (!matchToRate) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
                <button 
                    onClick={() => setMatchToRate(null)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-black text-center mb-1">Valorar Partido</h2>
                <p className="text-xs text-gray-400 text-center mb-6 uppercase tracking-wider font-bold">
                    {matchToRate.club}
                </p>

                <div className="space-y-6">
                    {/* Respect Rating */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 block mb-2 text-center">RESPETO Y PUNTUALIDAD</label>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                                <button
                                    key={star}
                                    onClick={() => setRatingScore({ ...ratingScore, respect: star })}
                                    className="transition-transform active:scale-110"
                                >
                                    <Star 
                                        className={`w-8 h-8 ${star <= ratingScore.respect ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} 
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Level Comparison */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 block mb-3 text-center">NIVEL REAL VS PERFIL</label>
                        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
                             <button
                                onClick={() => setRatingScore({ ...ratingScore, levelComparison: -1 })}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${ratingScore.levelComparison === -1 ? 'bg-red-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 Menos
                             </button>
                             <button
                                onClick={() => setRatingScore({ ...ratingScore, levelComparison: 0 })}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${ratingScore.levelComparison === 0 ? 'bg-gray-800 text-white shadow-md' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 Igual
                             </button>
                             <button
                                onClick={() => setRatingScore({ ...ratingScore, levelComparison: 1 })}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${ratingScore.levelComparison === 1 ? 'bg-green-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 Más
                             </button>
                        </div>
                        <p className="text-[10px] text-gray-400 text-center mt-2">
                            Ayuda a calibrar el nivel de la comunidad.
                        </p>
                    </div>
                </div>

                <button 
                    onClick={submitRating}
                    className="w-full mt-8 bg-black text-white font-bold py-3.5 rounded-xl shadow-lg active:scale-95 transition-transform"
                >
                    ENVIAR VALORACIÓN
                </button>
            </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans text-gray-900 pb-safe">
      <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl overflow-hidden relative">
        
        {/* Toast Notification */}
        {toastMessage && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-slide-down w-[90%] max-w-sm">
                <div className="bg-gray-900/90 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-white/10">
                    <div className="bg-green-500 rounded-full p-1">
                        <Check className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            </div>
        )}

        {/* Main Views */}
        {currentView === 'feed' && renderFeed()}
        {currentView === 'active' && renderActive()}
        {currentView === 'profile' && renderProfile()}
        
        {/* Navigation Bar */}
        <Navigation currentView={currentView} onNavigate={setCurrentView} />

        {/* Modals */}
        {isCreateModalOpen && renderCreateModal()}
        {renderJoinModal()}
        {renderDeleteModal()}
        {renderRateModal()}

      </div>
    </div>
  );
};

export default App;