const ArticleCard = ({ article, isBookmarked, onBookmarkClick, darkMode }) => {
    return (
        <article className="article-card" style={{ backgroundColor: darkMode ? '#1e293b' : 'white', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', display: 'flex', gap: '20px', alignItems: 'flex-start', transition: 'transform 0.2s' }}>
            {article.thumbnailUrl && (
                <img src={article.thumbnailUrl} alt={`Thumbnail for ${article.title}`} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '12px', backgroundColor: darkMode ? '#334155' : '#f8fafc', flexShrink: 0 }} />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
                <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: darkMode ? '#f8fafc' : '#0f172a' }}>
                    <h2 style={{ margin: '0 0 12px 0', fontSize: '1.25rem', fontWeight: '700', lineHeight: '1.4' }}>{article.title}</h2>
                </a>
                <div className="article-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', color: darkMode ? '#94a3b8' : '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{ backgroundColor: darkMode ? '#334155' : '#f1f5f9', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', color: darkMode ? '#cbd5e1' : '#475569', textTransform: 'capitalize', letterSpacing: '0.5px' }}>{article.source}</span>
                        <span>By {article.author}</span>
                    </div>
                    <button
                        onClick={() => onBookmarkClick(article)}
                        aria-label={isBookmarked ? `Remove ${article.title} from bookmarks` : `Save ${article.title} to bookmarks`}
                        style={{ background: isBookmarked ? (darkMode ? '#451a03' : '#fef3c7') : (darkMode ? '#0f172a' : '#f8fafc'), border: isBookmarked ? (darkMode ? '1px solid #78350f' : '1px solid #fde68a') : (darkMode ? '1px solid #334155' : '1px solid #e2e8f0'), color: isBookmarked ? (darkMode ? '#fbbf24' : '#d97706') : (darkMode ? '#94a3b8' : '#64748b'), borderRadius: '20px', padding: '6px 14px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                    >
                        {isBookmarked ? '★ Saved' : '☆ Save'}
                    </button>
                </div>
            </div>
        </article>
    );
};

export default ArticleCard;
