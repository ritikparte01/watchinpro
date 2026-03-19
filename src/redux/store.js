import { configureStore, createSlice } from '@reduxjs/toolkit';

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    current: null,
    list: [],
  },
  reducers: {
    setUsers: (state, action) => {
      state.list = action.payload;
    },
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

const visitorsSlice = createSlice({
  name: 'visitors',
  initialState: {
    list: [],
  },
  reducers: {
    setVisitors: (state, action) => {
      state.list = action.payload;
    },
    addVisitor: (state, action) => {
      // Avoid duplicate visitors (realtime sync + manual add)
      const exists = state.list.find(v => v.id === action.payload.id);
      if (!exists) {
        state.list.unshift(action.payload);
      }
    },
    updateVisitorStatus: (state, action) => {
      const { id, status } = action.payload;
      const visitor = state.list.find(v => v.id === id);
      if (visitor) {
        visitor.status = status;
        if (status === 'approved') {
          visitor.timestamp = new Date().toISOString(); // Reset timer on approval
        }
      }
    }
  },
});

const deliveriesSlice = createSlice({
  name: 'deliveries',
  initialState: {
    list: [],
  },
  reducers: {
    setDeliveries: (state, action) => {
      state.list = action.payload;
    },
    addDelivery: (state, action) => {
      state.list.unshift(action.payload);
    },
    updateDeliveryStatus: (state, action) => {
      const { id, status } = action.payload;
      const delivery = state.list.find(d => d.id === id);
      if (delivery) {
        delivery.status = status;
      }
    }
  }
});

const announcementsSlice = createSlice({
  name: 'announcements',
  initialState: {
    list: [],
    readCount: 0, // how many the resident has "seen"
  },
  reducers: {
    setAnnouncements: (state, action) => {
      state.list = action.payload;
    },
    addAnnouncement: (state, action) => {
      const exists = state.list.find(a => a.id === action.payload.id);
      if (!exists) state.list.unshift(action.payload);
    },
    markAllRead: (state) => {
      state.readCount = state.list.length;
    },
  },
});

export const { setCurrentUser, resetCurrentUser, addUser, setUsers } = usersSlice.actions;
export const { addVisitor, updateVisitorStatus, setVisitors } = visitorsSlice.actions;
export const { addDelivery, updateDeliveryStatus, setDeliveries } = deliveriesSlice.actions;
export const { setAnnouncements, addAnnouncement, markAllRead } = announcementsSlice.actions;

// Local storage persistence
const loadState = () => {
  try {
    const serializedState = localStorage.getItem('watchin_state');
    if (serializedState === null) {
      return undefined;
    }
    return JSON.parse(serializedState);
  } catch (err) {
    return undefined;
  }
};

const saveState = (state) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem('watchin_state', serializedState);
  } catch {
    // ignore write errors
  }
};

const persistedState = loadState();

const store = configureStore({
  reducer: {
    users: usersSlice.reducer,
    visitors: visitorsSlice.reducer,
    deliveries: deliveriesSlice.reducer,
    announcements: announcementsSlice.reducer,
  },
  preloadedState: persistedState,
});

store.subscribe(() => {
  saveState({
    users: store.getState().users,
    visitors: store.getState().visitors,
  });
});

export default store;