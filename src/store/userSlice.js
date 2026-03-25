import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../services/api';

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

const loadLocalPreferences = () => {
    const localPrefs = localStorage.getItem('readhub_preferences');
    return localPrefs ? JSON.parse(localPrefs) : [];
};

const userSlice = createSlice({
    name: 'user',
    initialState: {
        sources: loadLocalPreferences(),
        bookmarks: [],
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
    }
});

export const { setLocalPreferences } = userSlice.actions;
export default userSlice.reducer;