// src/utils/usePersistentState.js
import { useState, useEffect } from 'react';

export const usePersistentState = (key, initial) => {
    const [state, setState] = useState(() => {
        try { return JSON.parse(localStorage.getItem(key)) || initial; }
        catch { return initial; }
    });
    useEffect(() => { localStorage.setItem(key, JSON.stringify(state)); }, [key, state]);
    return [state, setState];
};

export const generateId = (pre) => `${pre}-${Math.floor(Math.random()*10000)}`;
export const getDate = () => new Date().toLocaleDateString('es-MX', {day: '2-digit', month: 'short', year: 'numeric'});
