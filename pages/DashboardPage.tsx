
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useParams, useNavigate, NavLink } from 'react-router-dom';
import { Chatbot, Conversation } from '../types';
import { getChatbots, getChatbot, getConversationsForBot, deleteChatbot } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { HomeIcon, MessageSquareIcon, PlusCircleIcon, ChevronLeftIcon, EditIcon, TrashIcon } from '../components/icons';
import ChatbotForm from '../components/ChatbotForm';
import ConversationView from '../components/ConversationView';

// --- Main Layout Component ---
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex h-screen bg-gray-900 text-gray-100">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {children}
        </main>
    </div>
);

// --- Sidebar Navigation ---
const Sidebar: React.FC = () => {
    const navLinkClasses = "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-400 transition-all hover:text-gray-50";
    const activeNavLinkClasses = "bg-gray-800 text-gray-50";
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/auth');
    };

    return (
        <nav className="hidden border-r border-gray-800 bg-gray-950/40 md:block w-64 p-4 flex flex-col">
            <div className="flex flex-col gap-2 flex-1">
                <h2 className="text-lg font-semibold mb-4">BotGen</h2>
                <NavLink to="/" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`} end>
                    <HomeIcon /> Accueil
                </NavLink>
                <NavLink to="/chatbots/new" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                    <PlusCircleIcon /> Nouveau Chatbot
                </NavLink>
            </div>

            <div className="border-t border-gray-800 pt-4">
                <div className="text-sm text-gray-400 mb-3 truncate">
                    {user?.email}
                </div>
                <button
                    onClick={handleSignOut}
                    className="w-full text-left flex items-center gap-3 rounded-lg px-3 py-2 text-gray-400 hover:text-gray-50 hover:bg-gray-800 transition-all"
                >
                    Se déconnecter
                </button>
            </div>
        </nav>
    );
};

// --- Page Components (rendered by router) ---

const DashboardHome: React.FC = () => {
    const [chatbots, setChatbots] = useState<Chatbot[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        getChatbots().then(data => {
            setChatbots(data);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="text-center p-10">Chargement des chatbots...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Tous les Chatbots</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {chatbots.map(bot => (
                    <div key={bot.id} className="bg-gray-800 p-5 rounded-lg shadow-lg cursor-pointer hover:bg-gray-700/50 transition-colors" onClick={() => navigate(`/chatbots/${bot.id}`)}>
                        <h2 className="text-xl font-semibold text-white">{bot.name}</h2>
                        <p className="text-gray-400">{bot.clientName}</p>
                        <div className="mt-4 flex justify-between items-center text-sm text-gray-300">
                            <span>{bot.conversationCount || 0} conversations</span>
                            <span>{new Date(bot.createdAt).toLocaleDateString('fr-FR')}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ChatbotDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [chatbot, setChatbot] = useState<Chatbot | null>(null);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        Promise.all([
            getChatbot(id),
            getConversationsForBot(id)
        ]).then(([botData, convData]) => {
            if (botData) setChatbot(botData);
            setConversations(convData);
            setLoading(false);
        });
    }, [id]);

    const handleCopy = () => {
        const iframeCode = `<iframe src="${window.location.origin}/widget?bot=${id}" width="400" height="600" style="border:none;"></iframe>`;
        navigator.clipboard.writeText(iframeCode);
        alert('Code iframe copié dans le presse-papiers !');
    };
    
    const handleDelete = async () => {
        if (id && window.confirm('Êtes-vous sûr de vouloir supprimer ce chatbot ?')) {
            await deleteChatbot(id);
            navigate('/');
        }
    };

    if (loading) return <div>Chargement des détails...</div>;
    if (!chatbot) return <div>Chatbot non trouvé.</div>;

    return (
        <div>
            <Link to="/" className="flex items-center gap-2 text-blue-400 hover:underline mb-4">
                <ChevronLeftIcon /> Retour à tous les chatbots
            </Link>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-3xl font-bold">{chatbot.name}</h1>
                    <p className="text-gray-400 text-lg">{chatbot.clientName}</p>
                </div>
                 <div className="flex gap-2">
                    <button onClick={() => navigate(`/chatbots/${id}/edit`)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2">
                        <EditIcon /> Modifier
                    </button>
                    <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2">
                        <TrashIcon /> Supprimer
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="bg-gray-800 p-5 rounded-lg shadow-lg">
                        <h2 className="text-xl font-semibold mb-4">Conversations</h2>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {conversations.length > 0 ? conversations.map(conv => (
                                <div key={conv.id} className="bg-gray-700/50 p-3 rounded-md cursor-pointer hover:bg-gray-700" onClick={() => navigate(`/conversations/${conv.id}`)}>
                                    <div className="flex justify-between text-sm">
                                        <span className="font-mono text-gray-400">Visiteur : {conv.visitorId}</span>
                                        <span className="text-gray-500">{new Date(conv.updatedAt).toLocaleString('fr-FR')}</span>
                                    </div>
                                    <p className="truncate text-gray-300 mt-1">{conv.lastMessage?.content || '...'}</p>
                                </div>
                            )) : <p className="text-gray-400">Aucune conversation pour le moment.</p>}
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 p-5 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold mb-4">Widget Intégré</h2>
                    <p className="text-gray-400 mb-4 text-sm">Copiez et collez ce code dans le HTML de votre site web où vous souhaitez que le widget de chat apparaisse.</p>
                    <div className="bg-gray-900 p-3 rounded-md font-mono text-sm text-yellow-300 overflow-x-auto">
                       {`<iframe src="${window.location.origin}/#/widget?bot=${id}" ... ></iframe>`}
                    </div>
                    <button onClick={handleCopy} className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                        Copier le code
                    </button>
                </div>
            </div>
        </div>
    );
};

const ChatbotFormPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    return <ChatbotForm chatbotId={id} />;
};

const ConversationDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    return <ConversationView conversationId={id} />;
};


// --- Main Router Component ---
const DashboardPage: React.FC = () => {
    return (
        <Layout>
            <Routes>
                <Route index element={<DashboardHome />} />
                <Route path="chatbots/new" element={<ChatbotFormPage />} />
                <Route path="chatbots/:id" element={<ChatbotDetails />} />
                <Route path="chatbots/:id/edit" element={<ChatbotFormPage />} />
                <Route path="conversations/:id" element={<ConversationDetailsPage />} />
            </Routes>
        </Layout>
    );
};

export default DashboardPage;
