const ArticleCard = ({ article, isBookmarked, onBookmarkClick }) => {
    return (
        <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px', display: 'flex', gap: '16px', alignItems: 'center' }}>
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
                    <button onClick={() => onBookmarkClick(article)} style={{ background: 'none', border: '1px solid #ccc', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                        {isBookmarked ? '★ Saved' : '☆ Save'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ArticleCard;