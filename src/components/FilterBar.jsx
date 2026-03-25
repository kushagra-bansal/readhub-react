const FilterBar = ({ searchInput, setSearchInput, handleSearch, source, handleSourceChange, darkMode }) => {
    const activeBtnStyle = { backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '20px', padding: '8px 16px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s' };
    const inactiveBtnStyle = { backgroundColor: darkMode ? '#1e293b' : '#f1f5f9', color: darkMode ? '#cbd5e1' : '#475569', border: 'none', borderRadius: '20px', padding: '8px 16px', fontWeight: '500', cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s' };

    return (
        <section aria-label="Search and filter" className="filter-bar" style={{ marginBottom: '28px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <form onSubmit={handleSearch} role="search" style={{ display: 'flex', gap: '5px' }}>
                <label htmlFor="search-input" className="sr-only" style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', borderWidth: 0 }}>Search articles</label>
                <input
                    id="search-input"
                    type="text"
                    placeholder="Search titles..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    style={{ padding: '10px 16px', borderRadius: '20px', border: darkMode ? '1px solid #334155' : '1px solid #cbd5e1', outline: 'none', fontSize: '14px', width: '220px', backgroundColor: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#f8fafc' : 'inherit' }}
                />
                <button type="submit" style={{ padding: '10px 16px', borderRadius: '20px', border: darkMode ? '1px solid #334155' : '1px solid #cbd5e1', backgroundColor: darkMode ? '#1e293b' : 'white', color: darkMode ? '#f8fafc' : '#0f172a', fontWeight: '600', cursor: 'pointer' }}>Search</button>
            </form>

            <div role="group" aria-label="Filter by source" className="filter-buttons">
                <button onClick={() => handleSourceChange('')} aria-pressed={source === ''} style={source === '' ? activeBtnStyle : inactiveBtnStyle}>All</button>{' '}
                <button onClick={() => handleSourceChange('hackernews')} aria-pressed={source === 'hackernews'} style={source === 'hackernews' ? activeBtnStyle : inactiveBtnStyle}>Hacker News</button>{' '}
                <button onClick={() => handleSourceChange('devto')} aria-pressed={source === 'devto'} style={source === 'devto' ? activeBtnStyle : inactiveBtnStyle}>Dev.to</button>{' '}
                <button onClick={() => handleSourceChange('reddit')} aria-pressed={source === 'reddit'} style={source === 'reddit' ? activeBtnStyle : inactiveBtnStyle}>Reddit</button>
            </div>
        </section>
    );
};

export default FilterBar;
