import React, { useState } from 'react';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import styled from 'styled-components';

const PaletteContainer = styled.div`
  margin-bottom: 30px;
`;

const Title = styled.h3`
  color: white;
  margin-bottom: 15px;
  font-size: 1.2rem;
`;

const CardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Card = styled.div`
  background: ${props => props.color};
  color: white;
  padding: 15px;
  border-radius: 8px;
  cursor: grab;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  transition: transform 0.2s ease;
  font-weight: 500;
  text-align: center;
  margin-bottom: 10px;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0,0,0,0.3);
  }
  
  &:active {
    cursor: grabbing;
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 4px;
  background: rgba(255,255,255,0.9);
  color: #2c3e50;
  font-size: 14px;
  margin-bottom: 10px;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  color: white;
  font-size: 0.9rem;
  font-weight: 500;
`;

const CardPalette = ({ onCardCreate }) => {
  const [descriptions, setDescriptions] = useState({
    income: '',
    expense: ''
  });

  const handleDescriptionChange = (type, value) => {
    setDescriptions(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const cardTypes = [
    { id: 'income', label: '💰 Income', color: '#27ae60' },
    { id: 'expense', label: '💸 Expense', color: '#e74c3c' }
  ];

  return (
    <PaletteContainer>
      <Title>Create Transaction Cards</Title>
      <Droppable droppableId="card-palette" isDropDisabled={true}>
        {(provided) => (
          <CardList
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {cardTypes.map((card, index) => (
              <div key={card.id}>
                <Label>{card.label} Description</Label>
                <Input
                  type="text"
                  value={descriptions[card.id]}
                  onChange={(e) => handleDescriptionChange(card.id, e.target.value)}
                  placeholder={`Enter ${card.id} description...`}
                />
                <Draggable 
                  key={card.id} 
                  draggableId={`${card.id}-${descriptions[card.id] || 'default'}`} 
                  index={index}
                  isDragDisabled={!descriptions[card.id]}
                >
                  {(provided, snapshot) => (
                    <Card
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      color={card.color}
                      style={{
                        ...provided.draggableProps.style,
                        opacity: snapshot.isDragging ? 0.8 : 1,
                        cursor: descriptions[card.id] ? 'grab' : 'not-allowed'
                      }}
                    >
                      {descriptions[card.id] || card.label}
                    </Card>
                  )}
                </Draggable>
              </div>
            ))}
            {provided.placeholder}
          </CardList>
        )}
      </Droppable>
    </PaletteContainer>
  );
};

export default CardPalette;