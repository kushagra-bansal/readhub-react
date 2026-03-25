const FilterBar = ({ searchInput, setSearchInput, handleSearch, source, handleSourceChange }) => {
    return (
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
    );
};

export default FilterBar;