import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import styled from 'styled-components';
import CalendarWithDragDrop from './components/CalendarWithDragDrop';
import Dashboard from './components/Dashboard';
import { v4 as uuidv4 } from 'uuid';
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

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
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
    const savedEvents = localStorage.getItem('calendarEvents');
    if (savedEvents) {
      setCalendarEvents(JSON.parse(savedEvents));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('calendarEvents', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  const onAddEvent = (event) => {
    setCalendarEvents(prev => [...prev, { ...event, id: uuidv4() }]);
  };

  const onUpdateAmount = (eventId, amount) => {
    setCalendarEvents(prev =>
      prev.map(event =>
        event.id === eventId ? { ...event, amount: parseFloat(amount) || 0 } : event
      )
    );
  };

  const onDeleteEvent = (eventId) => {
    setCalendarEvents(prev => prev.filter(e => e.id !== eventId));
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
                <div style={{opacity:.85}}>Click a date to add Income or Expense.</div>
                <div style={{marginTop:12, fontSize:12, opacity:.8}}>
                  Legend:
                  <div style={{display:'flex',gap:6,alignItems:'center',marginTop:6}}>
                    <span style={{width:10,height:10,borderRadius:99,background:'#3498db'}} /> Income (blue)
                  </div>
                  <div style={{display:'flex',gap:6,alignItems:'center',marginTop:4}}>
                    <span style={{width:10,height:10,borderRadius:99,background:'#2ecc71'}} /> Savings (green)
                  </div>
                  <div style={{display:'flex',gap:6,alignItems:'center',marginTop:4}}>
                    <span style={{width:10,height:10,borderRadius:99,background:'#e74c3c'}} /> Expenses (red)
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