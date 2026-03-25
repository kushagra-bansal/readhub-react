import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchArticles } from './services/api';
import { checkAuthStatus } from './store/authSlice';
import { setLocalPreferences, updateCloudPreferences } from './store/userSlice';

function App() {
  const dispatch = useDispatch();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get Auth and User state from Redux
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { sources } = useSelector((state) => state.user);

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

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Content Aggregator Feed</h1>

      {/* Controls: Search and Filters */}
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

      {loading ? (
        <p>Loading articles...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {articles.length === 0 && <p>No articles found.</p>}
          {articles.map((article) => (
            <div key={article.articleId} style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
              <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#0066cc' }}>
                <h2 style={{ margin: '0 0 8px 0' }}>{article.title}</h2>
              </a>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                <span>By {article.author}</span>
                <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{article.source}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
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
    </div>
  );
}

export default App;