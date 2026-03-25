import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../services/api';
import { logout } from './authSlice';

// Thunk to fetch preferences from cloud
export const fetchCloudPreferences = createAsyncThunk(
    'user/fetchCloudPreferences',
    async () => {
        const response = await api.get('/users/preferences');
        return response.data.preferences.sources;
    }
);

// Thunk to save preferences to cloud
export const updateCloudPreferences = createAsyncThunk(
    'user/updateCloudPreferences',
    async (sources) => {
        const response = await api.put('/users/preferences', { sources });
        return response.data.preferences.sources;
    }
);

// Thunk to fetch user's bookmarks
export const fetchBookmarks = createAsyncThunk(
    'user/fetchBookmarks',
    async () => {
        const response = await api.get('/users/bookmarks');
        return response.data.data; // Array of full article objects
    }
);

// Thunk to toggle a bookmark
export const toggleBookmark = createAsyncThunk(
    'user/toggleBookmark',
    async ({ article, action }) => {
        await api.post('/users/bookmarks', { articleId: article.articleId, action });
        return { article, action };
    }
);

const loadLocalPreferences = () => {
    const localPrefs = localStorage.getItem('readhub_preferences');
    return localPrefs ? JSON.parse(localPrefs) : [];
};

const userSlice = createSlice({
    name: 'user',
    initialState: {
        sources: loadLocalPreferences(),
        bookmarkedArticles: [],
        bookmarkedIds: [], // Array of IDs for quick UI checking (e.g., highlighting the star icon)
        status: 'idle',
    },
    reducers: {
        setLocalPreferences: (state, action) => {
            state.sources = action.payload;
            localStorage.setItem('readhub_preferences', JSON.stringify(action.payload));
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchCloudPreferences.fulfilled, (state, action) => {
            // Strategy A: Cloud completely overwrites local
            state.sources = action.payload;
            localStorage.setItem('readhub_preferences', JSON.stringify(action.payload));
        });
        builder.addCase(updateCloudPreferences.fulfilled, (state, action) => {
            state.sources = action.payload;
            localStorage.setItem('readhub_preferences', JSON.stringify(action.payload));
        });
        builder.addCase(fetchBookmarks.fulfilled, (state, action) => {
            state.bookmarkedArticles = action.payload;
            state.bookmarkedIds = action.payload.map(article => article.articleId);
        });
        builder.addCase(toggleBookmark.fulfilled, (state, action) => {
            const { article, action: toggleAction } = action.payload;
            if (toggleAction === 'add') {
                state.bookmarkedIds.push(article.articleId);
                if (!state.bookmarkedArticles.find(a => a.articleId === article.articleId)) {
                    state.bookmarkedArticles.unshift(article); // Optimistically add to top of bookmarks list
                }
            } else if (toggleAction === 'remove') {
                state.bookmarkedIds = state.bookmarkedIds.filter(id => id !== article.articleId);
                state.bookmarkedArticles = state.bookmarkedArticles.filter(a => a.articleId !== article.articleId);
            }
        });
        builder.addCase(toggleBookmark.rejected, (state, action) => {
            // Rollback optimistic update on failure
            const { article, action: toggleAction } = action.meta.arg;
            if (toggleAction === 'add') {
                // Was trying to add: remove it back
                state.bookmarkedIds = state.bookmarkedIds.filter(id => id !== article.articleId);
                state.bookmarkedArticles = state.bookmarkedArticles.filter(a => a.articleId !== article.articleId);
            } else if (toggleAction === 'remove') {
                // Was trying to remove: add it back
                if (!state.bookmarkedIds.includes(article.articleId)) {
                    state.bookmarkedIds.push(article.articleId);
                    state.bookmarkedArticles.unshift(article);
                }
            }
        });
        builder.addCase(logout, (state) => {
            state.bookmarkedArticles = [];
            state.bookmarkedIds = [];
            state.sources = loadLocalPreferences(); // Revert back to local guest preferences
        });
    }
});

export const { setLocalPreferences } = userSlice.actions;
export default userSlice.reducer;