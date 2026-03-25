const Pagination = ({ page, totalPages, setPage, loading }) => {
    return (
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
    );
};

export default Pagination;