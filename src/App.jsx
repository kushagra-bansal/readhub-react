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
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [view, setView] = useState('feed'); // 'feed' or 'bookmarks'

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
    } else if (params.get('verified') === 'false') {
      alert('Email verification failed. The link may be invalid or expired.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      try {
        const response = await fetchArticles({ page, limit: 10, search, source });
        setArticles(response.data);
        setTotalPages(response.pagination.totalPages || 1);
      } catch (error) {
        console.error('Failed to load articles');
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
    <div style={{ maxWidth: '840px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>Readhub Feed</h1>
        <div>
          {isAuthLoading ? null : isAuthenticated ? (
            <button onClick={() => setIsLogoutModalOpen(true)} style={{ padding: '8px 16px', cursor: 'pointer', borderRadius: '20px', border: '1px solid #e2e8f0', backgroundColor: 'white', color: '#64748b', fontWeight: '600' }}>Logout</button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} style={{ padding: '10px 20px', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: '600' }}>Login / Register</button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '24px', marginBottom: '24px', borderBottom: '1px solid #e2e8f0' }}>
        <button onClick={() => setView('feed')} style={{ background: 'none', border: 'none', borderBottom: view === 'feed' ? '2px solid #2563eb' : '2px solid transparent', padding: '0 0 12px 0', fontSize: '16px', fontWeight: view === 'feed' ? '600' : '500', color: view === 'feed' ? '#2563eb' : '#64748b', cursor: 'pointer', transition: 'all 0.2s' }}>My Feed</button>
        {isAuthenticated && (
          <button onClick={() => setView('bookmarks')} style={{ background: 'none', border: 'none', borderBottom: view === 'bookmarks' ? '2px solid #2563eb' : '2px solid transparent', padding: '0 0 12px 0', fontSize: '16px', fontWeight: view === 'bookmarks' ? '600' : '500', color: view === 'bookmarks' ? '#2563eb' : '#64748b', cursor: 'pointer', transition: 'all 0.2s' }}>My Bookmarks</button>
        )}
      </div>

      {/* Controls: Only show search and filters on Feed view */}
      {view === 'feed' && (
        <FilterBar
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          handleSearch={handleSearch}
          source={source}
          handleSourceChange={handleSourceChange}
        />
      )}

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
            />
          ))}
        </div>
      )}

      {/* Pagination Controls - Only show on Feed */}
      {view === 'feed' && (
        <Pagination
          page={page}
          totalPages={totalPages}
          setPage={setPage}
          loading={loading}
        />
      )}

      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}

      <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} />
    </div>
  );
}

export default App;