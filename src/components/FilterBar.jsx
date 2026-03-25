const FilterBar = ({ searchInput, setSearchInput, handleSearch, source, handleSourceChange }) => {
    const activeBtnStyle = { backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '20px', padding: '8px 16px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s' };
    const inactiveBtnStyle = { backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '20px', padding: '8px 16px', fontWeight: '500', cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s' };

    return (
        <div style={{ marginBottom: '28px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '5px' }}>
                <input
                    type="text"
                    placeholder="Search titles..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    style={{ padding: '10px 16px', borderRadius: '20px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', width: '220px', backgroundColor: '#f8fafc' }}
                />
                <button type="submit" style={{ padding: '10px 16px', borderRadius: '20px', border: '1px solid #cbd5e1', backgroundColor: 'white', color: '#0f172a', fontWeight: '600', cursor: 'pointer' }}>Search</button>
            </form>

            <button onClick={() => handleSourceChange('')} style={source === '' ? activeBtnStyle : inactiveBtnStyle}>All</button>
            <button onClick={() => handleSourceChange('hackernews')} style={source === 'hackernews' ? activeBtnStyle : inactiveBtnStyle}>Hacker News</button>
            <button onClick={() => handleSourceChange('devto')} style={source === 'devto' ? activeBtnStyle : inactiveBtnStyle}>Dev.to</button>
            <button onClick={() => handleSourceChange('reddit')} style={source === 'reddit' ? activeBtnStyle : inactiveBtnStyle}>Reddit</button>
        </div>
    );
};

export default FilterBar;