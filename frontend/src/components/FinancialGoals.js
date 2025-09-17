import React, { useState } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const GoalsContainer = styled.div`
  background: rgba(255,255,255,0.1);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
`;

const Title = styled.h3`
  color: white;
  margin-bottom: 15px;
  font-size: 1.2rem;
`;

const GoalForm = styled.form`
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(255,255,255,0.1);
  border-radius: 6px;
`;

const InputGroup = styled.div`
  margin-bottom: 15px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 5px;
  color: white;
  font-size: 0.9rem;
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 4px;
  background: rgba(255,255,255,0.9);
  color: #2c3e50;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 8px;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 4px;
  background: rgba(255,255,255,0.9);
  color: #2c3e50;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 10px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  
  &:hover {
    background: #2980b9;
  }
`;

const GoalList = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const GoalItem = styled.div`
  background: rgba(255,255,255,0.1);
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 10px;
  border-left: 4px solid ${props => props.color};
`;

const GoalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
`;

const GoalTitle = styled.h4`
  margin: 0;
  color: white;
  font-size: 1rem;
`;

const GoalAmount = styled.div`
  color: #ecf0f1;
  font-size: 0.9rem;
  font-weight: 500;
`;

const GoalProgress = styled.div`
  margin-bottom: 10px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 5px;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${props => props.color};
  width: ${props => props.percentage}%;
  transition: width 0.3s ease;
`;

const ProgressText = styled.div`
  color: #ecf0f1;
  font-size: 0.8rem;
  text-align: center;
`;

const GoalDetails = styled.div`
  color: #bdc3c7;
  font-size: 0.8rem;
  margin-bottom: 10px;
`;

const GoalActions = styled.div`
  display: flex;
  gap: 10px;
`;

const ActionButton = styled.button`
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  
  ${props => props.danger ? `
    background: #e74c3c;
    color: white;
  ` : `
    background: rgba(255,255,255,0.2);
    color: white;
  `}
  
  &:hover {
    opacity: 0.8;
  }
`;

const SummaryStats = styled.div`
  background: rgba(255,255,255,0.1);
  border-radius: 6px;
  padding: 15px;
  margin-top: 20px;
`;

const StatItem = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: white;
  font-size: 0.9rem;
  
  &:last-child {
    margin-bottom: 0;
    font-weight: bold;
    border-top: 1px solid rgba(255,255,255,0.2);
    padding-top: 8px;
  }
`;

// Modal styles for viewing/editing a goal
const GoalModalBackdrop = styled.div`
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center; z-index: 1200;
`;

const GoalModal = styled.div`
  background: white; color: #2c3e50; border-radius: 8px; min-width: 520px;
  max-width: 90vw; box-shadow: 0 8px 24px rgba(0,0,0,0.3); padding: 24px;
`;

const GoalModalHeader = styled.div`
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;
`;

const GoalModalTitle = styled.h3`
  margin: 0; font-size: 1.25rem; color: #2c3e50;
`;

const GoalModalRow = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;
`;

const InlineError = styled.div`
  color: #e74c3c; font-size: 0.85rem; margin-top: 4px;
`;

const FinancialGoals = ({ goals, onAddGoal, onUpdateGoal, onDeleteGoal, selectedGoal, onSelectGoal, getGoalTotals, getEventsForGoal, globalTotals }) => {
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const navigate = useNavigate();
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    startDate: '',
    endDate: '',
    description: ''
  });
  const [activeGoal, setActiveGoal] = useState(null);
  const [editData, setEditData] = useState({ title: '', targetAmount: '', startDate: '', endDate: '', description: '' });
  const [editError, setEditError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newGoal.title && newGoal.targetAmount && newGoal.startDate && newGoal.endDate) {
      // overlap check before creating
      const s = new Date(newGoal.startDate);
      const eDate = new Date(newGoal.endDate);
      const s0 = new Date(s.setHours(0,0,0,0));
      const e0 = new Date(eDate.setHours(0,0,0,0));
      const conflict = goals.some(g => {
        const gs = new Date(new Date(g.startDate).setHours(0,0,0,0));
        const ge = new Date(new Date(g.endDate).setHours(0,0,0,0));
        return s0 <= ge && gs <= e0;
      });
      if (conflict) {
        alert('Timeframe overlaps another project goal. Choose different dates.');
        return;
      }

      onAddGoal({
        ...newGoal,
        targetAmount: parseFloat(newGoal.targetAmount),
        startDate: new Date(newGoal.startDate).toISOString(),
        endDate: new Date(newGoal.endDate).toISOString()
      });
      setNewGoal({ title: '', targetAmount: '', startDate: '', endDate: '', description: '' });
      setIsAddingGoal(false);
    }
  };

  const rangesOverlap = (aStart, aEnd, bStart, bEnd) => {
    return aStart <= bEnd && bStart <= aEnd;
  };

  const openGoalModal = (goal) => {
    setActiveGoal(goal);
    setEditError('');
    setEditData({
      title: goal.title,
      targetAmount: String(goal.targetAmount ?? ''),
      startDate: goal.startDate ? new Date(goal.startDate).toISOString().slice(0,10) : '',
      endDate: goal.endDate ? new Date(goal.endDate).toISOString().slice(0,10) : '',
      description: goal.description || ''
    });
  };

  const closeGoalModal = () => {
    setActiveGoal(null);
    setEditError('');
  };

  const saveGoalEdits = () => {
    if (!activeGoal) return;
    const start = editData.startDate ? new Date(editData.startDate) : null;
    const end = editData.endDate ? new Date(editData.endDate) : null;
    if (!editData.title || !editData.targetAmount || !start || !end) {
      setEditError('Please fill in title, target amount, start date, and end date.');
      return;
    }
    if (start > end) {
      setEditError('Start date must be before or equal to end date.');
      return;
    }
    // Check overlap with other goals
    const s = new Date(start.setHours(0,0,0,0));
    const e = new Date(end.setHours(0,0,0,0));
    const conflict = goals.some(g => {
      if (g.id === activeGoal.id) return false;
      const gs = new Date(new Date(g.startDate).setHours(0,0,0,0));
      const ge = new Date(new Date(g.endDate).setHours(0,0,0,0));
      return rangesOverlap(s, e, gs, ge);
    });
    if (conflict) {
      setEditError('Timeframe overlaps another project goal. Choose different dates.');
      return;
    }

    onUpdateGoal(activeGoal.id, {
      title: editData.title,
      targetAmount: parseFloat(editData.targetAmount),
      startDate: new Date(editData.startDate).toISOString(),
      endDate: new Date(editData.endDate).toISOString(),
      description: editData.description
    });
    closeGoalModal();
  };

  const calculateProgress = (goal) => {
    const totals = getGoalTotals(goal.id);
    const currentAmount = totals.net;
    const progress = Math.min((currentAmount / goal.targetAmount) * 100, 100);
    return Math.max(progress, 0);
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#27ae60';
    if (progress >= 75) return '#f39c12';
    if (progress >= 50) return '#e67e22';
    return '#e74c3c';
  };

  const getGoalColor = (goal) => {
    const progress = calculateProgress(goal);
    return getProgressColor(progress);
  };

  const totalGoalAmount = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const currentAmount = goals.reduce((sum, goal) => {
    const totals = getGoalTotals(goal.id);
    return sum + totals.net;
  }, 0);
  const overallProgress = totalGoalAmount > 0 ? (currentAmount / totalGoalAmount) * 100 : 0;

  return (
    <GoalsContainer>
      <Title>Financial Goals</Title>
      <div style={{display:'flex',gap:8,marginBottom:12}}>
        <ActionButton onClick={() => navigate('/dashboard')}>Dashboard</ActionButton>
      </div>
      
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'10px',marginBottom:'12px'}}>
        <div style={{background:'rgba(255,255,255,0.15)',borderRadius:6,padding:12,color:'#e8fff1',border:'1px solid rgba(39,174,96,0.5)'}}>
          <div style={{fontSize:12,opacity:.8}}>Total Income</div>
          <div style={{fontWeight:700,color:'#27ae60'}}>${globalTotals.income.toFixed(2)}</div>
        </div>
        <div style={{background:'rgba(255,255,255,0.15)',borderRadius:6,padding:12,color:'#ffecec',border:'1px solid rgba(231,76,60,0.5)'}}>
          <div style={{fontSize:12,opacity:.8}}>Total Spent</div>
          <div style={{fontWeight:700,color:'#e74c3c'}}>${globalTotals.spent.toFixed(2)}</div>
        </div>
        <div style={{background:'rgba(255,255,255,0.15)',borderRadius:6,padding:12,color:'#eaf4ff',border:'1px solid rgba(52,152,219,0.5)'}}>
          <div style={{fontSize:12,opacity:.8}}>Total Net</div>
          <div style={{fontWeight:700,color:'#3498db'}}>${globalTotals.net.toFixed(2)}</div>
        </div>
      </div>

      {!isAddingGoal ? (
        <Button onClick={() => setIsAddingGoal(true)}>
          + Add New Goal
        </Button>
      ) : (
        <GoalForm onSubmit={handleSubmit}>
          <InputGroup>
            <Label>Goal Title</Label>
            <Input
              type="text"
              value={newGoal.title}
              onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
              placeholder="e.g., Buy plane ticket to Hong Kong"
              required
            />
          </InputGroup>
          
          <InputGroup>
            <Label>Target Amount ($)</Label>
            <Input
              type="number"
              value={newGoal.targetAmount}
              onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
              placeholder="1000"
              step="0.01"
              min="0"
              required
            />
          </InputGroup>
          
          <InputGroup>
            <Label>Start Date</Label>
            <Input
              type="date"
              value={newGoal.startDate}
              onChange={(e) => setNewGoal({...newGoal, startDate: e.target.value})}
              required
            />
          </InputGroup>
          <InputGroup>
            <Label>End Date</Label>
            <Input
              type="date"
              value={newGoal.endDate}
              onChange={(e) => setNewGoal({...newGoal, endDate: e.target.value})}
              min={newGoal.startDate || undefined}
              required
            />
          </InputGroup>
          
          <InputGroup>
            <Label>Description (optional)</Label>
            <Input
              type="text"
              value={newGoal.description}
              onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
              placeholder="Additional notes..."
            />
          </InputGroup>
          
          <ButtonGroup>
            <ActionButton type="button" onClick={() => setIsAddingGoal(false)}>
              Cancel
            </ActionButton>
            <ActionButton type="submit">
              Add Goal
            </ActionButton>
          </ButtonGroup>
        </GoalForm>
      )}

      <GoalList>
        {goals.map(goal => {
          const progress = calculateProgress(goal);
          const color = getGoalColor(goal);
       
          
          return (
            <GoalItem key={goal.id} color={color}>
              <GoalHeader>
                <GoalTitle style={{display:'flex',alignItems:'center',gap:8}}>
                  <span style={{width:10,height:10,borderRadius:99,backgroundColor:color,display:'inline-block'}} />
                  {goal.title}
                </GoalTitle>
                <GoalAmount>${goal.targetAmount.toFixed(2)}</GoalAmount>
              </GoalHeader>
              
              <GoalDetails>
                {goal.description && <div>{goal.description}</div>}
                <div>Timeframe: {format(new Date(goal.startDate), 'MMM dd, yyyy')} - {format(new Date(goal.endDate), 'MMM dd, yyyy')}</div>
              </GoalDetails>
              
              <GoalProgress>
                <ProgressBar>
                  <ProgressFill 
                    color={color} 
                    percentage={Math.min(progress, 100)} 
                  />
                </ProgressBar>
                <ProgressText>
                  {progress.toFixed(1)}% Complete
                </ProgressText>
              </GoalProgress>
              
              <GoalActions>
                <ActionButton onClick={() => onSelectGoal(goal)}>Open</ActionButton>
                <ActionButton onClick={() => openGoalModal(goal)}>Edit</ActionButton>
                <ActionButton 
                  danger 
                  onClick={() => onDeleteGoal(goal.id)}
                >
                  Delete
                </ActionButton>
              </GoalActions>
            </GoalItem>
          );
        })}
      </GoalList>

      {goals.length > 0 && (
        <SummaryStats>
          <StatItem>
            <span>Total Goals:</span>
            <span>${totalGoalAmount.toFixed(2)}</span>
          </StatItem>
          <StatItem>
            <span>Current Amount:</span>
            <span>${currentAmount.toFixed(2)}</span>
          </StatItem>
          <StatItem>
            <span>Overall Progress:</span>
            <span>{overallProgress.toFixed(1)}%</span>
          </StatItem>
        </SummaryStats>
      )}

      {activeGoal && (
        <GoalModalBackdrop onClick={closeGoalModal}>
          <GoalModal onClick={(e) => e.stopPropagation()}>
            <GoalModalHeader>
              <GoalModalTitle>Edit Project Goal</GoalModalTitle>
              <button onClick={closeGoalModal} style={{border:'none',background:'transparent',cursor:'pointer',fontSize:18}}>✕</button>
            </GoalModalHeader>

            <InputGroup>
              <Label>Title</Label>
              <Input type="text" value={editData.title} onChange={(e)=>setEditData({...editData,title:e.target.value})} />
            </InputGroup>

            <GoalModalRow>
              <div>
                <Label>Target Amount ($)</Label>
                <Input type="number" value={editData.targetAmount} onChange={(e)=>setEditData({...editData,targetAmount:e.target.value})} min="0" step="0.01" />
              </div>
              <div>
                <Label>Start Date</Label>
                <Input type="date" value={editData.startDate} onChange={(e)=>setEditData({...editData,startDate:e.target.value})} />
              </div>
            </GoalModalRow>

            <GoalModalRow>
              <div>
                <Label>End Date</Label>
                <Input type="date" value={editData.endDate} min={editData.startDate||undefined} onChange={(e)=>setEditData({...editData,endDate:e.target.value})} />
              </div>
              <div>
                <Label>Description</Label>
                <Input type="text" value={editData.description} onChange={(e)=>setEditData({...editData,description:e.target.value})} />
              </div>
            </GoalModalRow>

            {editError && <InlineError>{editError}</InlineError>}

            <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:12}}>
              <ActionButton type="button" onClick={closeGoalModal}>Cancel</ActionButton>
              <ActionButton type="button" onClick={saveGoalEdits}>Save</ActionButton>
            </div>
          </GoalModal>
        </GoalModalBackdrop>
      )}

      {selectedGoal && (
        <div style={{background:'rgba(255,255,255,0.1)',borderRadius:6,padding:12,marginTop:12}}>
          <div style={{color:'#ecf0f1',fontWeight:600,marginBottom:8}}>Selected Goal Details</div>
          <div style={{display:'flex',gap:16,flexWrap:'wrap',marginBottom:8}}>
            <div>Earned: <span style={{color:'#27ae60',fontWeight:700}}>${getGoalTotals(selectedGoal.id).earned.toFixed(2)}</span></div>
            <div>Spent: <span style={{color:'#e74c3c',fontWeight:700}}>${getGoalTotals(selectedGoal.id).spent.toFixed(2)}</span></div>
            <div>Net: <span style={{color:'#3498db',fontWeight:700}}>${getGoalTotals(selectedGoal.id).net.toFixed(2)}</span></div>
          </div>
          <div style={{maxHeight:160,overflowY:'auto',background:'rgba(255,255,255,0.08)',borderRadius:6,padding:8}}>
            {(getEventsForGoal(selectedGoal.id) || []).length === 0 && (
              <div style={{color:'#bdc3c7',fontStyle:'italic'}}>No transactions yet.</div>
            )}
            {(getEventsForGoal(selectedGoal.id) || []).map(ev => (
              <div key={ev.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 8px',borderBottom:'1px solid rgba(255,255,255,0.12)'}}>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <span style={{width:8,height:8,borderRadius:99,backgroundColor:ev.type==='income'?'#27ae60':'#e74c3c'}} />
                  <span style={{color:'#ecf0f1'}}>{ev.title}</span>
                </div>
                <div style={{color: ev.type==='income'?'#27ae60':'#e74c3c',fontWeight:700}}>${(ev.amount||0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </GoalsContainer>
  );
};

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
`;

export default FinancialGoals;
