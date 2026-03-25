import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchArticles } from './services/api';
import { checkAuthStatus, logoutUser } from './store/authSlice';
import { setLocalPreferences, updateCloudPreferences, fetchCloudPreferences, fetchBookmarks, toggleBookmark } from './store/userSlice';
import AuthModal from './components/AuthModal';
import ArticleCard from './components/ArticleCard';
import FilterBar from './components/FilterBar';
import LogoutModal from './components/LogoutModal';
import Pagination from './components/Pagination';

function App() {
  const dispatch = useDispatch();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [view, setView] = useState('feed'); // 'feed' or 'bookmarks'
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  // Get Auth and User state from Redux
  const { isAuthenticated, isAuthLoading } = useSelector((state) => state.auth);
  const { sources, bookmarkedIds, bookmarkedArticles } = useSelector((state) => state.user);

  // Filter and Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const source = sources.length > 0 ? sources[0] : ''; // Map array to string for the API

  // Search State (input tracks typing, search triggers the API)
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // On initial app load, check for an HttpOnly cookie to see if we are logged in
  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  // Manage body background for Dark Mode
  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? '#0f172a' : '#ffffff';
    document.body.style.color = darkMode ? '#f8fafc' : '#0f172a';
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Sync cloud preferences seamlessly when user logs in
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCloudPreferences());
      dispatch(fetchBookmarks());
    }
  }, [isAuthenticated, dispatch]);

  // Switch back to Feed view automatically if the user logs out while viewing bookmarks
  useEffect(() => {
    if (!isAuthenticated && view === 'bookmarks') {
      setView('feed');
    }
  }, [isAuthenticated, view]);

  // Handle verification callback from the backend
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verified') === 'true') {
      alert('Email verified successfully! You can now log in.');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('verified') === 'expired') {
      alert('This verification link has expired. Please log in and use the "Resend verification email" option to get a new link.');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('verified') === 'false') {
      alert('Email verification failed. The link may be invalid.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetchArticles({ page, limit: 10, search, source });
        setArticles(response.data);
        setTotalPages(response.pagination.totalPages || 1);
      } catch (err) {
        setError('Failed to load articles. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, [page, search, source]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1); // Reset to first page on new search
    setSearch(searchInput);
  };

  const handleSourceChange = (newSource) => {
    setPage(1); // Reset to first page on new filter

    const newSourcesArray = newSource ? [newSource] : []; // Convert to array for Redux

    if (isAuthenticated) {
      dispatch(updateCloudPreferences(newSourcesArray));
    } else {
      dispatch(setLocalPreferences(newSourcesArray));
    }
  };

  const handleBookmarkClick = (article) => {
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }
    const isBookmarked = bookmarkedIds.includes(article.articleId);
    dispatch(toggleBookmark({ article, action: isBookmarked ? 'remove' : 'add' }));
  };

  const displayedArticles = view === 'feed' ? articles : bookmarkedArticles;

  return (
    <div className="app-container" style={{ maxWidth: '840px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, -apple-system, sans-serif', color: darkMode ? '#f8fafc' : '#0f172a' }}>
      <header className="app-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>Readhub</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button onClick={() => setDarkMode(!darkMode)} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '4px' }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
          {isAuthLoading ? null : isAuthenticated ? (
            <button onClick={() => setIsLogoutModalOpen(true)} style={{ padding: '8px 16px', cursor: 'pointer', borderRadius: '20px', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', backgroundColor: darkMode ? '#1e293b' : 'white', color: darkMode ? '#cbd5e1' : '#64748b', fontWeight: '600' }}>Logout</button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} style={{ padding: '10px 20px', backgroundColor: darkMode ? '#f8fafc' : '#0f172a', color: darkMode ? '#0f172a' : 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: '600' }}>Login / Register</button>
          )}
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav aria-label="Feed navigation" style={{ display: 'flex', gap: '24px', marginBottom: '24px', borderBottom: darkMode ? '1px solid #334155' : '1px solid #e2e8f0' }}>
        <button onClick={() => setView('feed')} aria-current={view === 'feed' ? 'page' : undefined} style={{ background: 'none', border: 'none', borderBottom: view === 'feed' ? '2px solid #2563eb' : '2px solid transparent', padding: '0 0 12px 0', fontSize: '16px', fontWeight: view === 'feed' ? '600' : '500', color: view === 'feed' ? (darkMode ? '#60a5fa' : '#2563eb') : (darkMode ? '#94a3b8' : '#64748b'), cursor: 'pointer', transition: 'all 0.2s' }}>My Feed</button>
        {isAuthenticated && (
          <button onClick={() => setView('bookmarks')} aria-current={view === 'bookmarks' ? 'page' : undefined} style={{ background: 'none', border: 'none', borderBottom: view === 'bookmarks' ? '2px solid #2563eb' : '2px solid transparent', padding: '0 0 12px 0', fontSize: '16px', fontWeight: view === 'bookmarks' ? '600' : '500', color: view === 'bookmarks' ? (darkMode ? '#60a5fa' : '#2563eb') : (darkMode ? '#94a3b8' : '#64748b'), cursor: 'pointer', transition: 'all 0.2s' }}>My Bookmarks</button>
        )}
      </nav>

      {/* Controls: Only show search and filters on Feed view */}
      {view === 'feed' && (
        <FilterBar
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          handleSearch={handleSearch}
          source={source}
          handleSourceChange={handleSourceChange}
          darkMode={darkMode}
        />
      )}

      {error && view === 'feed' && (
        <div role="alert" style={{ textAlign: 'center', padding: '32px 0' }}>
          <p style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</p>
          <button onClick={() => { setError(null); setLoading(true); fetchArticles({ page, limit: 10, search, source }).then(res => { setArticles(res.data); setTotalPages(res.pagination.totalPages || 1); }).catch(() => setError('Failed to load articles. Please try again.')).finally(() => setLoading(false)); }} style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#2563eb', color: 'white', fontWeight: '600', cursor: 'pointer' }}>Retry</button>
        </div>
      )}

      <main aria-label={view === 'feed' ? 'Article feed' : 'Bookmarked articles'}>
        {loading && view === 'feed' ? (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '40px 0' }}>Loading fresh content...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {displayedArticles.length === 0 && <p style={{ color: '#64748b', textAlign: 'center', padding: '40px 0' }}>No articles found.</p>}
            {displayedArticles.map((article) => (
              <ArticleCard
                key={article.articleId}
                article={article}
                isBookmarked={bookmarkedIds.includes(article.articleId)}
                onBookmarkClick={handleBookmarkClick}
                darkMode={darkMode}
              />
            ))}
          </div>
        )}
      </main>

      {/* Pagination Controls - Only show on Feed */}
      {view === 'feed' && (
        <Pagination
          page={page}
          totalPages={totalPages}
          setPage={setPage}
          loading={loading}
          darkMode={darkMode}
        />
      )}

      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} darkMode={darkMode} />}

      <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} darkMode={darkMode} />
    </div>
  );
}

export default App;