import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchArticles } from './services/api';
import { checkAuthStatus, logoutUser } from './store/authSlice';
import { setLocalPreferences, updateCloudPreferences, fetchCloudPreferences, fetchBookmarks, toggleBookmark } from './store/userSlice';
import AuthModal from './components/AuthModal';

function App() {
  const dispatch = useDispatch();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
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
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>Content Aggregator Feed</h1>
        <div>
          {isAuthLoading ? null : isAuthenticated ? (
            <button onClick={() => dispatch(logoutUser())} style={{ padding: '8px 16px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc' }}>Logout</button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} style={{ padding: '8px 16px', backgroundColor: '#0066cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Login / Register</button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <button onClick={() => setView('feed')} style={{ background: 'none', border: 'none', fontSize: '16px', fontWeight: view === 'feed' ? 'bold' : 'normal', color: view === 'feed' ? '#0066cc' : '#333', cursor: 'pointer' }}>My Feed</button>
        {isAuthenticated && (
          <button onClick={() => setView('bookmarks')} style={{ background: 'none', border: 'none', fontSize: '16px', fontWeight: view === 'bookmarks' ? 'bold' : 'normal', color: view === 'bookmarks' ? '#0066cc' : '#333', cursor: 'pointer' }}>My Bookmarks</button>
        )}
      </div>

      {/* Controls: Only show search and filters on Feed view */}
      {view === 'feed' && (
        <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '5px' }}>
            <input
              type="text"
              placeholder="Search titles..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <button type="submit" style={{ padding: '8px 12px' }}>Search</button>
          </form>

          <button onClick={() => handleSourceChange('')} style={{ fontWeight: source === '' ? 'bold' : 'normal' }}>All</button>
          <button onClick={() => handleSourceChange('hackernews')} style={{ fontWeight: source === 'hackernews' ? 'bold' : 'normal' }}>Hacker News</button>
          <button onClick={() => handleSourceChange('devto')} style={{ fontWeight: source === 'devto' ? 'bold' : 'normal' }}>Dev.to</button>
          <button onClick={() => handleSourceChange('reddit')} style={{ fontWeight: source === 'reddit' ? 'bold' : 'normal' }}>Reddit</button>
        </div>
      )}

      {loading && view === 'feed' ? (
        <p>Loading articles...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {displayedArticles.length === 0 && <p>No articles found.</p>}
          {displayedArticles.map((article) => (
            <div key={article.articleId} style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px', display: 'flex', gap: '16px', alignItems: 'center' }}>
              {article.thumbnailUrl && (
                <img src={article.thumbnailUrl} alt="thumbnail" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#f0f0f0' }} />
              )}
              <div style={{ flex: 1 }}>
                <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#0066cc' }}>
                  <h2 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>{article.title}</h2>
                </a>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', color: '#555' }}>
                  <div>
                    <span>By {article.author}</span> • <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{article.source}</span>
                  </div>
                  <button onClick={() => handleBookmarkClick(article)} style={{ background: 'none', border: '1px solid #ccc', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                    {bookmarkedIds.includes(article.articleId) ? '★ Saved' : '☆ Save'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls - Only show on Feed */}
      {view === 'feed' && (
        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
          >
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages || loading}
          >
            Next
          </button>
        </div>
      )}

      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}
    </div>
  );
}

export default App;