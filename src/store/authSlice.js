import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../services/api';

// Silent refresh on initial app load
export const checkAuthStatus = createAsyncThunk(
    'auth/checkStatus',
    async (_, { dispatch }) => {
        try {
            const response = await api.post('/auth/refresh');
            dispatch(setCredentials({ accessToken: response.data.accessToken }));
            return true;
        } catch (error) {
            dispatch(logout());
            return false;
        }
    }
);

const initialState = {
    token: null, // Strictly in memory now
    isAuthenticated: false,
    isAuthLoading: true, // Delays auth-dependent UI until we verify the cookie
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action) => {
            state.token = action.payload.accessToken;
            state.isAuthenticated = true;
            state.isAuthLoading = false;
        },
        logout: (state) => {
            state.token = null;
            state.isAuthenticated = false;
            state.isAuthLoading = false;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(checkAuthStatus.fulfilled, (state) => {
            state.isAuthLoading = false;
        });
        builder.addCase(checkAuthStatus.rejected, (state) => {
            state.isAuthLoading = false;
        });
    }
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;