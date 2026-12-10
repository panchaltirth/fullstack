import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import UsersPage from './pages/UsersPage.jsx';
import './styles.css';

const queryClient=new QueryClient({defaultOptions:{queries:{refetchOnWindowFocus:false},mutations:{retry:0}}});
createRoot(document.getElementById('root')).render(<QueryClientProvider client={queryClient}><BrowserRouter><Routes><Route path="/users" element={<UsersPage/>}/><Route path="*" element={<Navigate to="/users" replace/>}/></Routes></BrowserRouter><ReactQueryDevtools initialIsOpen={false}/></QueryClientProvider>);
