import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../config/apiConfig';

const TryBagContext = createContext(null);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

function tryBagReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, items: action.payload };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] };
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(item => item.productId !== action.payload.productId || item.size !== action.payload.size) };
    case 'CLEAR':
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function TryBagProvider({ children }) {
  const [state, dispatch] = useReducer(tryBagReducer, initialState);

  const MAX_TRIAL_PRODUCTS = 5;
  const user = useSelector((rootState) => rootState.auth?.user);
  const userId = user?.id;
  const currentJwt = localStorage.getItem('jwt');
  const requestRef = useRef(0);

  const fetchTryBag = useCallback(async () => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt || !userId) return;
    const requestId = ++requestRef.current;
    dispatch({ type: 'FETCH_START' });
    try {
      const response = await api.get('/api/try-and-buy/bag', {
        headers: { Authorization: jwt },
      });
      if (requestId !== requestRef.current) return;
      dispatch({ type: 'FETCH_SUCCESS', payload: response.data.items || [] });
    } catch (error) {
      if (requestId !== requestRef.current) return;
      dispatch({ type: 'FETCH_ERROR', payload: error.message });
    }
  }, [userId]);

  const addToTryBag = useCallback(async (productId, size) => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) throw new Error('Please sign in to add items to Try Bag');

    const existing = state.items.find(i => i.productId === productId && i.size === size);
    if (existing) {
      return { items: state.items, alreadyExists: true };
    }

    const response = await api.post('/api/try-and-buy/bag/add', { productId, size }, {
      headers: { Authorization: jwt },
    });
    dispatch({ type: 'ADD_ITEM', payload: response.data.items.find(i => i.productId === productId && i.size === size) });
    return response.data;
  }, [state.items]);

  const removeFromTryBag = useCallback(async (productId, size) => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) throw new Error('Please sign in');
    await api.delete(`/api/try-and-buy/bag/${productId}/${size}`, {
      headers: { Authorization: jwt },
    });
    dispatch({ type: 'REMOVE_ITEM', payload: { productId, size } });
  }, []);

  const clearTryBag = useCallback(async () => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return;
    const items = state.items;
    for (const item of items) {
      await api.delete(`/api/try-and-buy/bag/${item.productId}/${item.size}`, {
        headers: { Authorization: jwt },
      });
    }
    dispatch({ type: 'CLEAR' });
  }, [state.items]);

  const count = state.items.length;

  const groups = [];
  for (let i = 0; i < state.items.length; i += MAX_TRIAL_PRODUCTS) {
    groups.push({
      groupNumber: i / MAX_TRIAL_PRODUCTS,
      items: state.items.slice(i, i + MAX_TRIAL_PRODUCTS),
    });
  }

  const groupCount = groups.length;
  const hasIncompleteGroup = groups.some(g => g.items.length < MAX_TRIAL_PRODUCTS);

  const identityRef = useRef(null);

  useEffect(() => {
    const identity = `${userId || ''}:${currentJwt || ''}`;
    if (identityRef.current !== identity) {
      identityRef.current = identity;
      requestRef.current += 1;
      dispatch({ type: 'CLEAR' });
    }
    if (!currentJwt) {
      dispatch({ type: 'CLEAR' });
      return;
    }
    fetchTryBag();
  }, [currentJwt, userId, fetchTryBag]);

  return (
    <TryBagContext.Provider value={{ ...state, fetchTryBag, addToTryBag, removeFromTryBag, clearTryBag, count, groups, groupCount, hasIncompleteGroup }}>
      {children}
    </TryBagContext.Provider>
  );
}

export function useTryBag() {
  const context = useContext(TryBagContext);
  if (!context) {
    throw new Error('useTryBag must be used within a TryBagProvider');
  }
  return context;
}
