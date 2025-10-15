import React, { useState } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import styled from 'styled-components';

const localizer = momentLocalizer(moment);

const CalendarContainer = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;       /* take remaining height */
  min-height: 0; /* enable child to size */
`;

const MonthNavigation = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #34495e;
  color: white;
  border-radius: 8px 8px 0 0;
`;

const NavButton = styled.button`
  background: #3498db;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  &:hover { background: #2980b9; }
  &:disabled { background: #7f8c8d; cursor: not-allowed; }
`;

const MonthTitle = styled.h3`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
`;

const CalendarWrapper = styled.div`
  flex: 1;          /* fill below the month nav */
  position: relative;
  min-height: 0;
`;


const EventModal = styled.div`
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white; padding: 30px; border-radius: 8px; min-width: 440px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
`;

const ModalTitle = styled.h3`
  margin: 0 0 20px 0; color: #2c3e50;
`;

const InputGroup = styled.div` margin-bottom: 16px; `;
const Label = styled.label` display: block; margin-bottom: 6px; font-weight: 500; color: #2c3e50; `;

const Input = styled.input`
  width: 100%; padding: 10px; border: 2px solid #ecf0f1; border-radius: 4px; font-size: 16px;
  &:focus { outline: none; border-color:rgb(19, 35, 46); }
`;

const Select = styled.select`
  width: 100%; padding: 10px; border: 2px solid #ecf0f1; border-radius: 4px; font-size: 16px;
  &:focus { outline: none; border-color: #3498db; }
`;

const ButtonGroup = styled.div` display: flex; gap: 10px; justify-content: flex-end; `;
const Button = styled.button`
  padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;
  ${props => props.$primary ? 'background:#3498db;color:white;' : 'background:#ecf0f1;color:#2c3e50;'}
  &:hover { opacity: 0.9; }
`;

const DeleteButton = styled.button`
  padding: 5px 10px; background: #e74c3c; color: white; border: none; border-radius: 4px;
  cursor: pointer; font-size: 12px; margin-left: 10px;
  &:hover { background: #c0392b; }
`;

const CalendarWithDragDrop = ({ events, onUpdateAmount, onDeleteEvent, onAddEvent, currentDate, onDateChange }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [amount, setAmount] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createDate, setCreateDate] = useState(null);
  const [createType, setCreateType] = useState('income');
  const [createDesc, setCreateDesc] = useState('');
  const [createAmt, setCreateAmt] = useState('');

  // Savings inputs for income
  const [useSavings, setUseSavings] = useState(false);
  const [savingsMode, setSavingsMode] = useState('percent'); // 'percent' | 'exact'
  const [savingsPercent, setSavingsPercent] = useState('');
  const [savingsExact, setSavingsExact] = useState('');

  // Expense category
  const [expenseCategory, setExpenseCategory] = useState('Wants'); // 'Wants' | 'Bills' | 'Other'

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setAmount(event.amount || '');
  };

  const handleCloseEventModal = () => { setSelectedEvent(null); setAmount(''); };

  const handleSaveAmount = () => {
    if (selectedEvent && amount !== '') {
      onUpdateAmount(selectedEvent.id, parseFloat(amount) || 0);
      handleCloseEventModal();
    }
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) { onDeleteEvent(selectedEvent.id); handleCloseEventModal(); }
  };

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: event.color, borderRadius: '4px', opacity: 0.95, color: 'white', border: 'none',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1px 6px',
      fontSize: '122px', fontWeight: '500', lineHeight: 1.2
    }
  });

  const goToPreviousMonth = () => onDateChange(moment(currentDate).subtract(1, 'month').toDate());
  const goToNextMonth = () => onDateChange(moment(currentDate).add(1, 'month').toDate());

  const openCreateModal = (date) => {
    setCreateDate(date);
    setCreateType('income');
    setCreateDesc('');
    setCreateAmt('');
    setUseSavings(false);
    setSavingsMode('percent');
    setSavingsPercent('');
    setSavingsExact('');
    setExpenseCategory('Wants');
    setCreateOpen(true);
  };
  const closeCreateModal = () => setCreateOpen(false);

  const saveCreate = () => {
    if (!createDate || !createDesc || createAmt === '') return;
    const start = new Date(createDate);
    const baseAmount = parseFloat(createAmt) || 0;

    if (createType === 'income') {
      let savedAmount = 0;
      if (useSavings) {
        if (savingsMode === 'percent') {
          const p = Math.max(0, Math.min(100, parseFloat(savingsPercent) || 0));
          savedAmount = +(baseAmount * (p / 100)).toFixed(2);
        } else {
          savedAmount = Math.max(0, Math.min(baseAmount, parseFloat(savingsExact) || 0));
        }
      }
      const incomeNet = +(baseAmount - savedAmount).toFixed(2);

      // Add income transaction
      if (incomeNet > 0) {
        onAddEvent({
          type: 'income',
          title: createDesc,
          amount: incomeNet,
          start,
          end: new Date(start.getTime() + 60 * 60 * 1000),
          // income blue
        });
      }
      
      // Add savings transaction if applicable
      if (savedAmount > 0) {
        onAddEvent({
          type: 'savings',
          title: `Savings`,
          amount: savedAmount,
          start,
          end: new Date(start.getTime() + 60 * 60 * 1000),
          color: '#2ecc71' // savings green
        });
      }
    } else {
      // Add expense transaction
      onAddEvent({
        type: 'expense',
        title: createDesc,
        amount: baseAmount,
        category: expenseCategory, // Wants | Bills | Other
        start,
        end: new Date(start.getTime() + 60 * 60 * 1000),
        color: '#e74c3c' // expense red
      });
    }

    closeCreateModal();
  };

  return (
    <>
      <CalendarContainer>
        <MonthNavigation>
          <NavButton onClick={goToPreviousMonth}>← Previous</NavButton>
          <MonthTitle>{moment(currentDate).format('MMMM YYYY')}</MonthTitle>
          <NavButton onClick={goToNextMonth}>Next →</NavButton>
        </MonthNavigation>

        <CalendarWrapper>
          <BigCalendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            eventStyleGetter={eventStyleGetter}
            defaultView="month"
            date={currentDate}
            onNavigate={onDateChange}
            toolbar={false}
            popup
            selectable
            onSelectSlot={(slot) => {
              if (!slot?.start) return;
              openCreateModal(slot.start);
            }}
            onSelectEvent={handleSelectEvent}
            components={{
              event: ({ event }) => (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <span>
                    {event.title}
                    {event.type === 'expense' && event.category ? ` (${event.category})` : ''}
                  </span>
                  {event.amount > 0 && <span style={{ fontWeight: 'bold' }}>${event.amount}</span>}
                </div>
              )
            }}
          />
        </CalendarWrapper>
      </CalendarContainer>

      {selectedEvent && (
        <EventModal onClick={handleCloseEventModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>
              {selectedEvent.title}
              <DeleteButton onClick={handleDeleteEvent}>Delete</DeleteButton>
            </ModalTitle>

            <InputGroup>
              <Label>Amount ($)</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} step="0.01" min="0" />
            </InputGroup>

            <ButtonGroup>
              <Button onClick={handleCloseEventModal}>Cancel</Button>
              <Button $primary onClick={handleSaveAmount}>Save</Button>
            </ButtonGroup>
          </ModalContent>
        </EventModal>
      )}

      {createOpen && (
        <EventModal onClick={closeCreateModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Add Transaction - {moment(createDate).format('MMM DD, YYYY')}</ModalTitle>

            <InputGroup>
              <Label>Type</Label>
              <Select value={createType} onChange={(e) => setCreateType(e.target.value)}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </Select>
            </InputGroup>

            <InputGroup>
              <Label>Description</Label>
              <Input type="text" value={createDesc} onChange={(e) => setCreateDesc(e.target.value)} placeholder="e.g., Salary, Rent, Groceries" />
            </InputGroup>

            <InputGroup>
              <Label>Amount ($)</Label>
              <Input type="number" value={createAmt} onChange={(e) => setCreateAmt(e.target.value)} step="0.01" min="0" />
            </InputGroup>

            {createType === 'income' && (
              <>
                <InputGroup style={{display:'flex', alignItems:'center', gap:8}}>
                  <input
                    id="useSavings"
                    type="checkbox"
                    checked={useSavings}
                    onChange={(e) => setUseSavings(e.target.checked)}
                  />
                  <Label htmlFor="useSavings" style={{margin:0}}>Deduct to Savings</Label>
                </InputGroup>

                {useSavings && (
                  <>
                    <InputGroup>
                      <Label>Method</Label>
                      <Select value={savingsMode} onChange={(e) => setSavingsMode(e.target.value)}>
                        <option value="percent">Percentage</option>
                        <option value="exact">Exact amount</option>
                      </Select>
                    </InputGroup>

                    {savingsMode === 'percent' ? (
                      <InputGroup>
                        <Label>Savings Percentage (%)</Label>
                        <Input
                          type="number"
                          value={savingsPercent}
                          onChange={(e) => setSavingsPercent(e.target.value)}
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </InputGroup>
                    ) : (
                      <InputGroup>
                        <Label>Savings Amount ($)</Label>
                        <Input
                          type="number"
                          value={savingsExact}
                          onChange={(e) => setSavingsExact(e.target.value)}
                          min="0"
                          step="0.01"
                        />
                      </InputGroup>
                    )}
                  </>
                )}
              </>
            )}

            {createType === 'expense' && (
              <InputGroup>
                <Label>Category</Label>
                <Select value={expenseCategory} onChange={(e) => setExpenseCategory(e.target.value)}>
                  <option value="Wants">Wants</option>
                  <option value="Bills">Bills</option>
                  <option value="Other">Other</option>
                </Select>
              </InputGroup>
            )}

            <ButtonGroup>
              <Button onClick={closeCreateModal}>Cancel</Button>
              <Button $primary onClick={saveCreate}>Add</Button>
            </ButtonGroup>
          </ModalContent>
        </EventModal>
      )}
    </>
  );
};

export default CalendarWithDragDrop;