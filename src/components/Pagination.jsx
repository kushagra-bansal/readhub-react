const Pagination = ({ page, totalPages, setPage, loading, darkMode }) => {
    return (
        <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderTop: darkMode ? '1px solid #334155' : '1px solid #e2e8f0' }}>
            <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                style={{ padding: '8px 16px', borderRadius: '8px', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', backgroundColor: darkMode ? '#1e293b' : 'white', color: darkMode ? '#f8fafc' : '#0f172a', fontWeight: '600', cursor: page === 1 || loading ? 'not-allowed' : 'pointer', opacity: page === 1 || loading ? 0.5 : 1 }}
            >
                Previous
            </button>
            <span style={{ color: darkMode ? '#94a3b8' : '#64748b', fontSize: '14px', fontWeight: '500' }}>Page {page} of {totalPages}</span>
            <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || loading}
                style={{ padding: '8px 16px', borderRadius: '8px', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', backgroundColor: darkMode ? '#1e293b' : 'white', color: darkMode ? '#f8fafc' : '#0f172a', fontWeight: '600', cursor: page === totalPages || loading ? 'not-allowed' : 'pointer', opacity: page === totalPages || loading ? 0.5 : 1 }}
            >
                Next
            </button>
        </div>
    );
};

export default Pagination;