import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import styled from 'styled-components';
import CalendarWithDragDrop from './components/CalendarWithDragDrop';
import Dashboard from './components/Dashboard';
import './App.css';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background-color: #f4f5f7;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
`;

const Sidebar = styled.div`
  width: 260px;
  background-color: #2c3e50;
  color: white;
  padding: 20px;
  overflow-y: auto;
`;

// frontend/src/App.js
const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  min-height: 0;   /* allow child to flex without overflow */
  overflow: hidden;/* prevent double scrollbars */
`;

const Header = styled.div`
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const Title = styled.h1`
  margin: 0;
  color: #2c3e50;
  font-size: 1.6rem;
`;

const NavLink = styled(Link)`
  display: inline-block;
  margin-top: 8px;
  color: #3498db;
  text-decoration: none;
  font-weight: 600;
`;

function App() {
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/transactions-simple');
      const data = await response.json();
      

      if (data.success) {
        const transactions = data.data.map(t => ({
          id: t._id,
          title: t.description,
          amount: t.amount,
          type: t.type,
          category: t.category?.name || 'General',
          start: new Date(t.date),
          end: new Date(t.date),
          color: t.type === 'income' ? '#3498db' : t.type === 'savings' ? '#2ecc71' : '#e74c3c'
        }));
        setCalendarEvents(transactions);
      }
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  };

  const onAddEvent = async (event) => {
    try {
      const transactionData = {
        description: event.title,
        amount: event.amount,
        type: event.type,
        date: event.start
      };

      const response = await fetch('http://localhost:4000/api/transactions-simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionData),
      });

      const data = await response.json();
      
    
      if (data.success) {
        const newTransaction = {
          id: data.data._id,
          title: data.data.description,
          amount: data.data.amount,
          type: data.data.type,
          category: data.data.category?.name,
          start: new Date(data.data.date),
          end: new Date(data.data.date),
          color: event.color || (data.data.type === 'income' ? '#3498db' : data.data.type === 'savings' ? '#2ecc71' : '#e74c3c')
        };
        
        setCalendarEvents(prev => [...prev, newTransaction]);
      }
    } catch (error) {
      console.error('Failed to create transaction:', error);
      alert('Failed to save transaction');
    }
  };

  const onUpdateAmount = async (eventId, amount) => {
    try {
      const response = await fetch(`http://localhost:4000/api/transactions-simple/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseFloat(amount) }),
      });

      if (response.ok) {
        setCalendarEvents(prev =>
          prev.map(event => event.id === eventId ? { ...event, amount: parseFloat(amount) } : event)
        );
      }
    } catch (error) {
      console.error('Failed to update transaction:', error);
      alert('Failed to update transaction');
    }
  };

  const onDeleteEvent = async (eventId) => {
    try {
      const response = await fetch(`http://localhost:4000/api/transactions-simple/${eventId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setCalendarEvents(prev => prev.filter(e => e.id !== eventId));
      }
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      alert('Failed to delete transaction');
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <AppContainer>
              <Sidebar>
                <div style={{fontWeight:700, marginBottom:8}}>Budget App</div>
                <div style={{marginTop:12, fontSize:12, opacity:.8}}>
                  Legend:
                  <div style={{display:'flex',gap:6,alignItems:'center',marginTop:6}}>
                    <span style={{width:10,height:10,borderRadius:99,background:'#3498db'}} /> Income
                  </div>
                  <div style={{display:'flex',gap:6,alignItems:'center',marginTop:4}}>
                    <span style={{width:10,height:10,borderRadius:99,background:'#2ecc71'}} /> Savings 
                  </div>
                  <div style={{display:'flex',gap:6,alignItems:'center',marginTop:4}}>
                    <span style={{width:10,height:10,borderRadius:99,background:'#e74c3c'}} /> Expenses 
                  </div>
                </div>
                <div style={{marginTop:16}}>
                  <NavLink to="/dashboard">Open Dashboard →</NavLink>
                </div>
              </Sidebar>

              <MainContent>
                <Header>
                  <Title>Calendar</Title>
                </Header>
                <CalendarWithDragDrop
                  events={calendarEvents}
                  onUpdateAmount={onUpdateAmount}
                  onDeleteEvent={onDeleteEvent}
                  onAddEvent={onAddEvent}
                  currentDate={currentDate}
                  onDateChange={setCurrentDate}
                />
              </MainContent>
            </AppContainer>
          }
        />
        <Route
          path="/dashboard"
          element={
            <MainContent>
              <Header>
                <Title>Dashboard</Title>
                <NavLink to="/">← Back to Calendar</NavLink>
              </Header>
              <Dashboard calendarEvents={calendarEvents} />
            </MainContent>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;