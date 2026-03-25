import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api, silentRefresh } from '../services/api';

// Login thunk
export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async ({ email, password }, { dispatch, rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            dispatch(setCredentials({ accessToken: response.data.accessToken }));
            return true;
        } catch (error) {
            return rejectWithValue({
                message: error.response?.data?.message || 'Login failed',
                code: error.response?.data?.code || null,
            });
        }
    }
);

// Register thunk
export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', { email, password });
            return response.data.message; // Return success message
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Registration failed');
        }
    }
);

// Logout thunk
export const logoutUser = createAsyncThunk(
    'auth/logoutUser',
    async (_, { dispatch }) => {
        await api.post('/auth/logout');
        dispatch(logout());
    }
);

// Resend verification email
export const resendVerification = createAsyncThunk(
    'auth/resendVerification',
    async ({ email }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/resend-verification', { email });
            return response.data.message;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to resend verification email');
        }
    }
);

// Silent refresh on initial app load
export const checkAuthStatus = createAsyncThunk(
    'auth/checkStatus',
    async (_, { dispatch }) => {
        try {
            const response = await silentRefresh();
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