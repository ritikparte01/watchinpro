import { configureStore, createSlice } from '@reduxjs/toolkit';

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    current: null,
    list: [
      { mobile: '9307996477', type: 'guard', name: 'Ritik Parte' },
      { mobile: '7387912883', type: 'resident', name: 'Rithik S' },
      // Add more users/roles here
    ],
  },
  reducers: {
    setCurrentUser: (state, action) => {
      state.current = action.payload;
    },
    resetCurrentUser: (state) => {
      state.current = null;
    },
    addUser: (state, action) => {
      state.list.push(action.payload);
    },
  },
});

export const { setCurrentUser, resetCurrentUser, addUser } = usersSlice.actions;

export default configureStore({
  reducer: {
    users: usersSlice.reducer,
  },
});