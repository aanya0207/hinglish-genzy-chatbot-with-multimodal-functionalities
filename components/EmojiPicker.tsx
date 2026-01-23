import React, { useState, useMemo, useRef, useEffect } from 'react';
import { SearchIcon, HistoryIcon, SmileyIcon, AnimalIcon, FoodIcon, TravelIcon, ActivityIcon, ObjectIcon, SymbolIcon, FlagIcon, CloseIcon } from './Icons';

const RECENT_EMOJIS_KEY = 'vibebot_recent_emojis';
const MAX_RECENT_EMOJIS = 24;

// A more comprehensive, categorized list of emojis
const EMOJI_CATEGORIES = [
    { name: 'Smileys & People', icon: <SmileyIcon className="w-6 h-6"/>, emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'] },
    { name: 'Animals & Nature', icon: <AnimalIcon className="w-6 h-6"/>, emojis: ['🙈', '🙉', '🙊', '🐵', '🐒', '🦍', '🦧', '🐶', '🐕', '🦮', '🐕‍🦺', '🐩', '🐺', '🦊', '🦝', '🐱', '🐈', '🐈‍⬛', '🦁', '🐯', '🐅', '🐆', '🐴', '🐎', '🦄', '🦓', '🦌', '🐮', '🐂', '🐃', '🐄', '🐷', '🐖', '🐗', '🐽', '🐏', '🐑', '🐐', '🐪', '🐫', '🦙', '🦒', '🐘', '🦏', '🦛', '🐭', '🐁', '🐀', '🐹', '🐰', '🐇', '🐿️', '🦔', '🦇', '🐻', '🐨', '🐼', '🦥', '🦦', '🦨', '🦘', ' badger', '🦃', '🐔', '🐓', '🐣', '🐤', '🐥', '🐦', '🐧', '🕊️', '🦅', '🦆', '🦢', '🦉', '🦩', '🦚', '🦜', '🐸', '🐊', '🐢', '🦎', '🐍', '🐲', '🐉', '🦕', '🦖', '🐳', '🐋', '🐬', '🐟', '🐠', '🐡', '🦈', '🐙', '🐚'] },
    { name: 'Food & Drink', icon: <FoodIcon className="w-6 h-6"/>, emojis: ['🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🥭', '🍎', '🍏', '🍐', '🍑', '🍒', '🍓', '🥝', '🍅', '🥥', '🥑', '🍆', '🥔', '🥕', '🌽', '🌶️', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄', '🥜', '🌰', '🍞', '🥐', '🥖', '🥨', '🥯', '🥞', '🧇', '🧀', '🍖', '🍗', '🥩', '🥓', '🍔', '🍟', '🍕', '🌭', '🥪', '🌮', '🌯', '🥙', '🧆', '🍳', ' nấu ăn', '🥘', '🍲', '🥣', '🥗', '🍿', '🧈', '🧂', '🥫', '🍱', '🍘', '🍙', '🍚', '🍛', '🍜', '🍝', '🍠', '🍢', '🍣', '🍤', '🍥', '🥮', '🍡', '🥟', '🥠', '🥡', '🦀', '🦞', '🦐', '🦑', '🦪'] },
    { name: 'Activities', icon: <ActivityIcon className="w-6 h-6"/>, emojis: ['🎨', '🎭', '🧗', '🤺', '🏇', '⛷️', '🏂', '🏌️', '🏄', '🚣', '🏊', '⛹️', '🏋️', '🚴', '🚵', '🤸', '🤼', '🤽', '🤾', '🤹', '🧘', '🎪', '🛹', '🛶', '🎗️', '🎟️', '🎫', '🏆', '🏅', '🥇', '🥈', '🥉', '⚽', '⚾', '🥎', '🏀', '🏐', '🏈', '🏉', '🎾', '🎳', '🏏', '🏑', '🏒', '🥍', '🏓', '🏸', '🥊', '🥋', '🥅', '⛳', '🎣', '🎽', '🎿', '🛷', '🥌', '🎯', '🎱', '🔮', '🎮', '🕹️', '🎰', '🎲', '🧩', '🧸', '♟️', '🎭'] },
    { name: 'Travel & Places', icon: <TravelIcon className="w-6 h-6"/>, emojis: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛', '🚜', '🛵', '🚲', '🛴', '🛹', '🚏', '🛣️', '🛤️', '⛽', '🚨', '🚔', '🚍', '🚘', '🚖', '🚡', '🚠', '🚟', '🚃', '🚋', '🚆', '🚇', '🚈', '🚉', '🚊', '🚝', '🚄', '🚅', '🚈', '🚞', '🚂', '🚃', '🚟', '🚠', '🚡', '✈️', '🛫', '🛬', '🛩️', '🛰️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛳️', '⛴️', '🚢', '⚓', '⛽', '🚧', '🚏', '🚦', '🚥', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏜️', '🌋', '⛰️', '🏔️', '🗻', '🏕️', '⛺', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🕍', '⛩️', '🕋'] },
    { name: 'Objects', icon: <ObjectIcon className="w-6 h-6"/>, emojis: ['⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏲️', '⏰', '🕰️', '⌛', '⏳', '📡', '🔋', '🔌', '💡', '🔦', '🕯️', '🧯', '🗑️', '🛢️', '💸', '💵', '💴', '💶', '💷', '💰', '💳', '💎', '⚖️', '🦯', '🧰', '🔧', '🔨', '⚒️', '🛠️', '⛏️', '🔩', '⚙️', '🧱', '⛓️', '🧲', '🔫', '💣', '🧨', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬', '⚰️', '⚱️', '🏺', '🔮', '📿', '🧿', '💈', '⚗️', '🔭', '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🩸', '🧬', '🦠', '🧫', '🧪', '🌡️', '🧹', '🧺', '🧻', '🚽', '🚰', '🚿', '🛁', '🛀', '🧼', '🪒', '🧽', '🧴', '🛎️', '🔑', '🗝️', '🚪', '🛋️', '🛏️', '🛌', '🧸', '🖼️', '🛍️', '🛒', '🎁', '🎈', '🎏', '🎀', '🎊', '🎉', '🎎', '🏮', '🎐', '🧧', '✉️', '📩', '📨', '📧', '💌', '📮', '📪', '📫', '📬', '📭', '📦', '📯', '📥', '📤', '📜', '📃', '📑', '🧾', '📊', '📈', '📉', '🗒️', '🗓️', '📆', '📅', '🗑️', '🗒️', '🗓️', '📇', '🗃️', '🗳️', '🗄️', '📋', '📁', '📂', '🗂️', '🗞️', '📰', '📓', '📔', '📒', '📕', '📗', '📘', '📙', '📚', '📖', '🔖', '🧷', '🔗', '📎', '🖇️', '📐', '📏', '🧮', '📌', '📍', '✂️', '🖊️', '🖋️', '✒️', '🖌️', '🖍️', '📝', '✏️', '🔍', '🔎', '🔏', '🔐', '🔒', '🔓'] },
    { name: 'Symbols', icon: <SymbolIcon className="w-6 h-6"/>, emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🉐', '㊗️', '㊙️', '🈂️', '🈚', '🈯', '💹', '❇️', '✳️', '❎', '✅', '✔️', '☑️', '🔘', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '🔺', '🔻', '🔼', '🔽', '➡️', '⬅️', '⬆️', '⬇️', '↗️', '↘️', '↙️', '↖️', '↕️', '↔️', '↪️', '↩️', '⤴️', '⤵️', '➕', '➖', '➗', '✖️', '♾️', '✔️', '☑️', '🔘', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '▪️', '▫️', '◾', '◽', '◼️', '◻️', '⬛', '⬜', '🔶', '🔷', '🔸', '🔹', '🔺', '🔻', '💠', '🔘', '🔳', '🔲', '🏁', '🚩', '🎌', '🏴', '🏳️'] },
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose }) => {
    const pickerRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

    const [searchTerm, setSearchTerm] = useState('');
    const [recentlyUsed, setRecentlyUsed] = useState<string[]>([]);
    const [hoveredEmoji, setHoveredEmoji] = useState<string | null>(null);
    const [activeCategory, setActiveCategory] = useState('Recent');

    useEffect(() => {
        try {
            const savedRecents = localStorage.getItem(RECENT_EMOJIS_KEY);
            if (savedRecents) {
                setRecentlyUsed(JSON.parse(savedRecents));
                if (JSON.parse(savedRecents).length > 0) {
                  setHoveredEmoji(JSON.parse(savedRecents)[0]);
                }
            } else {
              setHoveredEmoji(EMOJI_CATEGORIES[0].emojis[0]);
              setActiveCategory(EMOJI_CATEGORIES[0].name);
            }
        } catch (e) {
            console.error("Failed to load recent emojis", e);
        }
    }, []);

    // Close picker on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);
    
    const handleSelectEmoji = (emoji: string) => {
        onSelect(emoji);

        const updatedRecents = [emoji, ...recentlyUsed.filter(e => e !== emoji)].slice(0, MAX_RECENT_EMOJIS);
        setRecentlyUsed(updatedRecents);
        localStorage.setItem(RECENT_EMOJIS_KEY, JSON.stringify(updatedRecents));
    };

    const categoriesToDisplay = useMemo(() => {
        const baseCategories = [...EMOJI_CATEGORIES];
        if (recentlyUsed.length > 0) {
            baseCategories.unshift({ name: 'Recent', icon: <HistoryIcon className="w-6 h-6"/>, emojis: recentlyUsed });
        }

        if (!searchTerm) return baseCategories;
        
        return baseCategories
            .map(category => ({
                ...category,
                emojis: category.emojis.filter(emoji => emoji.includes(searchTerm)) // Simple search
            }))
            .filter(category => category.emojis.length > 0);
    }, [searchTerm, recentlyUsed]);

    const handleCategoryClick = (categoryName: string) => {
        categoryRefs.current[categoryName]?.scrollIntoView({ behavior: 'smooth' });
    };
    
    // Update active category on scroll
    useEffect(() => {
        const handleScroll = () => {
            const container = scrollRef.current;
            if (!container) return;
            
            let currentCategory = '';
            // Iterate backwards to find the last category that is scrolled past the top
            for (const categoryName of Object.keys(categoryRefs.current).reverse()) {
                const element = categoryRefs.current[categoryName];
                if (element && element.offsetTop - container.scrollTop < 100) {
                    currentCategory = categoryName;
                    break;
                }
            }
            if (currentCategory && currentCategory !== activeCategory) {
                setActiveCategory(currentCategory);
            } else if (!currentCategory && categoriesToDisplay.length > 0) {
                setActiveCategory(categoriesToDisplay[0].name);
            }
        };

        const container = scrollRef.current;
        container?.addEventListener('scroll', handleScroll);
        return () => container?.removeEventListener('scroll', handleScroll);
    }, [activeCategory, categoriesToDisplay]);
    
    const navCategories = useMemo(() => {
        const cats = [...EMOJI_CATEGORIES];
        if (recentlyUsed.length > 0) {
             cats.unshift({ name: 'Recent', icon: <HistoryIcon className="w-6 h-6"/>, emojis: [] });
        }
        return cats;
    }, [recentlyUsed]);


    return (
        <div ref={pickerRef} className="absolute bottom-full right-0 mb-2 w-80 h-96 bg-slate-800 border border-slate-700/50 rounded-xl shadow-lg z-10 flex flex-col overflow-hidden text-slate-300 animate-[fade-in_150ms_ease-out]">
            {/* Header */}
            <div className="p-2 border-b border-slate-700/50">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-700/50 border border-transparent focus:border-purple-500 focus:ring-0 rounded-lg pl-10 pr-8 py-1.5 text-sm transition-colors"
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                            <CloseIcon className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Categories */}
            <div className="p-2 flex items-center justify-around border-b border-slate-700/50">
                {navCategories.map(cat => (
                    <button key={cat.name} title={cat.name} onClick={() => handleCategoryClick(cat.name)} className={`p-1 rounded-md transition-colors ${activeCategory === cat.name ? 'text-purple-400' : 'text-slate-500 hover:bg-slate-700 hover:text-purple-400'}`}>
                        {cat.icon}
                    </button>
                ))}
            </div>

            {/* Emoji Grid */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                {categoriesToDisplay.map(category => (
                    <div key={category.name} ref={el => { categoryRefs.current[category.name] = el; }}>
                        <h3 className="text-sm font-semibold text-slate-400 py-2 sticky top-0 bg-slate-800/80 backdrop-blur-sm px-1">{category.name}</h3>
                        <div className="grid grid-cols-8 gap-1">
                            {category.emojis.map(emoji => (
                                <button
                                    key={emoji}
                                    onClick={() => handleSelectEmoji(emoji)}
                                    onMouseEnter={() => setHoveredEmoji(emoji)}
                                    className="text-2xl rounded-lg p-1 aspect-square flex items-center justify-center hover:bg-slate-700/50 transition-colors"
                                    aria-label={`Select emoji ${emoji}`}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
                {categoriesToDisplay.length === 0 && (
                    <div className="text-center py-8 text-slate-500">No emojis found</div>
                )}
            </div>

            {/* Footer */}
            <div className="p-2 border-t border-slate-700/50 flex items-center gap-3">
                <span className="text-3xl">{hoveredEmoji || '🙂'}</span>
                <span className="text-sm text-slate-400 truncate">What's Your Vibe?</span>
            </div>
        </div>
    );
};

export default EmojiPicker;