import React, { useState } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import styled from 'styled-components';

// Set up moment localizer
const localizer = momentLocalizer(moment);

const CalendarContainer = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  height: 600px;
  position: relative;
`;

const EventModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  padding: 30px;
  border-radius: 8px;
  min-width: 400px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
`;

const ModalTitle = styled.h3`
  margin: 0 0 20px 0;
  color: #2c3e50;
`;

const InputGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #2c3e50;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px;
  border: 2px solid #ecf0f1;
  border-radius: 4px;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

const Button = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  
  ${props => props.primary ? `
    background: #3498db;
    color: white;
  ` : `
    background: #ecf0f1;
    color: #2c3e50;
  `}
  
  &:hover {
    opacity: 0.8;
  }
`;

const DeleteButton = styled.button`
  padding: 5px 10px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-left: 10px;
  
  &:hover {
    background: #c0392b;
  }
`;

const CardModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const CardModalContent = styled.div`
  background: white;
  padding: 30px;
  border-radius: 8px;
  min-width: 400px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
`;

const CardOption = styled.button`
  width: 100%;
  padding: 20px;
  margin: 10px 0;
  border: 2px solid ${props => props.color};
  border-radius: 8px;
  background: ${props => props.color}20;
  color: ${props => props.color};
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.color};
    color: white;
  }
`;

const DragDropCalendar = ({ events, onUpdateAmount, onDeleteEvent, onAddEvent, showCardModal, onCloseCardModal, selectedDate }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [amount, setAmount] = useState('');

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setAmount(event.amount || '');
  };

  const handleCloseModal = () => {
    setSelectedEvent(null);
    setAmount('');
  };

  const handleSaveAmount = () => {
    if (selectedEvent && amount !== '') {
      onUpdateAmount(selectedEvent.id, amount);
      handleCloseModal();
    }
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      onDeleteEvent(selectedEvent.id);
      handleCloseModal();
    }
  };

  const handleCardSelect = (type) => {
    if (selectedDate) {
      onAddEvent(selectedDate, type);
      onCloseCardModal();
    }
  };

  const eventStyleGetter = (event) => {
    return {
      style: {
        backgroundColor: event.color,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '2px 8px',
        fontSize: '12px',
        fontWeight: '500'
      }
    };
  };

  const eventPropGetter = (event) => {
    return {
      onClick: () => handleSelectEvent(event)
    };
  };

  return (
    <>
      <CalendarContainer>
        <BigCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventPropGetter}
          eventStyleGetter={eventStyleGetter}
          views={['month', 'week', 'day']}
          defaultView="month"
          popup
          showMultiDayTimes
          step={60}
          timeslots={1}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={(slotInfo) => {
            // Handle slot selection for adding events
            if (slotInfo.start) {
              onAddEvent(slotInfo.start, null);
            }
          }}
          selectable
          components={{
            event: ({ event }) => (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span>{event.title}</span>
                {event.amount > 0 && (
                  <span style={{ fontWeight: 'bold' }}>
                    ${event.amount}
                  </span>
                )}
              </div>
            )
          }}
        />
      </CalendarContainer>

      {selectedEvent && (
        <EventModal onClick={handleCloseModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>
              {selectedEvent.title}
              <DeleteButton onClick={handleDeleteEvent}>
                Delete
              </DeleteButton>
            </ModalTitle>
            
            <InputGroup>
              <Label>Amount ($)</Label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                step="0.01"
                min="0"
              />
            </InputGroup>
            
            <ButtonGroup>
              <Button onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button primary onClick={handleSaveAmount}>
                Save
              </Button>
            </ButtonGroup>
          </ModalContent>
        </EventModal>
      )}

      {showCardModal && (
        <CardModal onClick={onCloseCardModal}>
          <CardModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Add Transaction</ModalTitle>
            <p style={{ marginBottom: '20px', color: '#7f8c8d' }}>
              Select the type of transaction for {selectedDate ? moment(selectedDate).format('MMM DD, YYYY') : 'this date'}:
            </p>
            
            <CardOption 
              color="#27ae60" 
              onClick={() => handleCardSelect('income')}
            >
              💰 Income
            </CardOption>
            
            <CardOption 
              color="#e74c3c" 
              onClick={() => handleCardSelect('expense')}
            >
              💸 Expense
            </CardOption>
            
            <ButtonGroup style={{ marginTop: '20px' }}>
              <Button onClick={onCloseCardModal}>
                Cancel
              </Button>
            </ButtonGroup>
          </CardModalContent>
        </CardModal>
      )}
    </>
  );
};

export default DragDropCalendar;
