import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
    name: "auth",
    initialState: { 
        isLoggedIn: false, 
        role: null,
        token: null,
        userId: null
    },
    reducers: {
        LogIn(state, action){
            state.isLoggedIn = true;
            state.role = action.payload?.role || 'user';
            state.token = action.payload?.token || null;
            state.userId = action.payload?.userId || null;
        },
       LogOut(state){
            state.isLoggedIn = false;
            state.role = null;
            state.token = null;
            state.userId = null;
        },
        changeRole(state, action){
            const role = action.payload;
            state.role = role;
        },
    },
});

export const authActions = authSlice.actions;
export default authSlice.reducer;
