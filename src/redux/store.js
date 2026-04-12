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
          visitor.timestamp = new Date().toISOString();
        }
      }
    },
    markVisitorTimedOut: (state, action) => {
      const { id } = action.payload;
      const visitor = state.list.find(v => v.id === id);
      if (visitor && !visitor.timedOut) {
        visitor.timedOut = true;
        visitor.timedOutAt = new Date().toISOString();
      }
    },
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

const preApprovalsSlice = createSlice({
  name: 'preApprovals',
  initialState: { list: [] },
  reducers: {
    setPreApprovals: (state, action) => { state.list = action.payload; },
    addPreApproval: (state, action) => {
      const exists = state.list.find(p => p.id === action.payload.id);
      if (!exists) state.list.unshift(action.payload);
    },
    updatePreApprovalStatus: (state, action) => {
      const { id, status } = action.payload;
      const item = state.list.find(p => p.id === id);
      if (item) item.status = status;
    }
  }
});

const serviceRequestsSlice = createSlice({
  name: 'serviceRequests',
  initialState: { list: [] },
  reducers: {
    setServiceRequests: (state, action) => { state.list = action.payload; },
    addServiceRequest: (state, action) => {
      const exists = state.list.find(s => s.id === action.payload.id);
      if (!exists) state.list.unshift(action.payload);
    },
    updateServiceRequestStatus: (state, action) => {
      const { id, status } = action.payload;
      const item = state.list.find(s => s.id === id);
      if (item) item.status = status;
    }
  }
});

const panicAlertsSlice = createSlice({
  name: 'panicAlerts',
  initialState: { list: [] },
  reducers: {
    setPanicAlerts: (state, action) => { state.list = action.payload; },
    addPanicAlert: (state, action) => {
      const exists = state.list.find(p => p.id === action.payload.id);
      if (!exists) state.list.unshift(action.payload);
    },
    updatePanicAlertStatus: (state, action) => {
      const { id, status } = action.payload;
      const item = state.list.find(p => p.id === id);
      if (item) item.status = status;
    }
  }
});

export const { setCurrentUser, resetCurrentUser, addUser, setUsers } = usersSlice.actions;
export const { addVisitor, updateVisitorStatus, setVisitors, markVisitorTimedOut } = visitorsSlice.actions;
export const { addDelivery, updateDeliveryStatus, setDeliveries } = deliveriesSlice.actions;
export const { setAnnouncements, addAnnouncement, markAllRead } = announcementsSlice.actions;
export const { setPreApprovals, addPreApproval, updatePreApprovalStatus } = preApprovalsSlice.actions;
export const { setServiceRequests, addServiceRequest, updateServiceRequestStatus } = serviceRequestsSlice.actions;
export const { setPanicAlerts, addPanicAlert, updatePanicAlertStatus } = panicAlertsSlice.actions;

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
    preApprovals: preApprovalsSlice.reducer,
    serviceRequests: serviceRequestsSlice.reducer,
    panicAlerts: panicAlertsSlice.reducer,
  },
  preloadedState: persistedState,
});

store.subscribe(() => {
  saveState({
    users: store.getState().users,
    visitors: store.getState().visitors,
    deliveries: store.getState().deliveries,
    announcements: store.getState().announcements,
    preApprovals: store.getState().preApprovals,
    serviceRequests: store.getState().serviceRequests,
    panicAlerts: store.getState().panicAlerts,
  });
});

export default store;