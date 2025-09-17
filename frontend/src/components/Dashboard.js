import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  padding: 0 20px 20px 20px;
`;

const Cards = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px;
  margin-bottom: 20px;
`;

const StatCard = styled.div`
  background: white; border-radius: 8px; padding: 16px; box-shadow: 0 2px 6px rgba(0,0,0,0.08);
`;

const Section = styled.div`
  background: white; border-radius: 8px; padding: 16px; box-shadow: 0 2px 6px rgba(0,0,0,0.08);
`;

const Title = styled.h2`
  margin: 0 0 12px 0; color: #2c3e50;
`;

const Row = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;
`;

function Pie({ size = 220, data = [] }) {
  const total = data.reduce((s, d) => s + (d.value || 0), 0) || 1;
  let angle = 0;
  const cx = size / 2, cy = size / 2, r = size / 2;

  const paths = data.map((d, i) => {
    const slice = (d.value / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + slice);
    const y2 = cy + r * Math.sin(angle + slice);
    const largeArc = slice > Math.PI ? 1 : 0;
    const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    angle += slice;
    return <path key={i} d={path} fill={d.color} />;
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {paths}
    </svg>
  );
}

const Dashboard = ({ calendarEvents }) => {
  const incomeTotal = calendarEvents.filter(e => e.type === 'income').reduce((s,e)=>s+(e.amount||0),0);
  const savingsTotal = calendarEvents.filter(e => e.type === 'savings').reduce((s,e)=>s+(e.amount||0),0);
  const expenseTotal = calendarEvents.filter(e => e.type === 'expense').reduce((s,e)=>s+(e.amount||0),0);

  const wantsTotal = calendarEvents.filter(e => e.type==='expense' && e.category==='Wants').reduce((s,e)=>s+(e.amount||0),0);
  const billsTotal = calendarEvents.filter(e => e.type==='expense' && e.category==='Bills').reduce((s,e)=>s+(e.amount||0),0);
  const otherTotal = calendarEvents.filter(e => e.type==='expense' && e.category==='Other').reduce((s,e)=>s+(e.amount||0),0);

  const incomeChartData = [
    { label: 'Expenses', value: expenseTotal, color: '#e74c3c' },
    { label: 'Savings', value: savingsTotal, color: '#2ecc71' },
    { label: 'Remaining', value: Math.max(0, incomeTotal - expenseTotal - savingsTotal), color: '#bdc3c7' },
  ];

  const expenseChartData = [
    { label: 'Wants', value: wantsTotal, color: '#f39c12' },
    { label: 'Bills', value: billsTotal, color: '#8e44ad' },
    { label: 'Other', value: otherTotal, color: '#2c3e50' },
  ];

  const pct = (part, whole) => whole > 0 ? ((part/whole)*100).toFixed(1) : '0.0';

  return (
    <Container>
      <Title>Dashboard</Title>
      <Cards>
        <StatCard>
          <div style={{fontSize:12, color:'#7f8c8d'}}>Total Income</div>
          <div style={{fontWeight:700, fontSize:22, color:'#3498db'}}>${incomeTotal.toFixed(2)}</div>
        </StatCard>
        <StatCard>
          <div style={{fontSize:12, color:'#7f8c8d'}}>Total Savings</div>
          <div style={{fontWeight:700, fontSize:22, color:'#2ecc71'}}>${savingsTotal.toFixed(2)}</div>
        </StatCard>
        <StatCard>
          <div style={{fontSize:12, color:'#7f8c8d'}}>Total Expenses</div>
          <div style={{fontWeight:700, fontSize:22, color:'#e74c3c'}}>${expenseTotal.toFixed(2)}</div>
        </StatCard>
        <StatCard>
          <div style={{fontSize:12, color:'#7f8c8d'}}>Net (Income - Savings - Expenses)</div>
          <div style={{fontWeight:700, fontSize:22, color:'#2c3e50'}}>${(incomeTotal - savingsTotal - expenseTotal).toFixed(2)}</div>
        </StatCard>
      </Cards>

      <Row>
        <Section>
          <div style={{fontWeight:600, marginBottom:8}}>Income Breakdown</div>
          <Pie size={240} data={incomeChartData} />
          <div style={{marginTop:10, fontSize:12}}>
            <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:4}}>
              <span style={{width:10,height:10,borderRadius:99,background:'#e74c3c'}} /> Expenses: {pct(expenseTotal, incomeTotal)}%
            </div>
            <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:4}}>
              <span style={{width:10,height:10,borderRadius:99,background:'#2ecc71'}} /> Savings: {pct(savingsTotal, incomeTotal)}%
            </div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <span style={{width:10,height:10,borderRadius:99,background:'#bdc3c7'}} /> Remaining: {pct(Math.max(0, incomeTotal - savingsTotal - expenseTotal), incomeTotal)}%
            </div>
          </div>
        </Section>

        <Section>
          <div style={{fontWeight:600, marginBottom:8}}>Expense Categories</div>
          <Pie size={240} data={expenseChartData} />
          <div style={{marginTop:10, fontSize:12}}>
            <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:4}}>
              <span style={{width:10,height:10,borderRadius:99,background:'#f39c12'}} /> Wants: {pct(wantsTotal, expenseTotal)}%
            </div>
            <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:4}}>
              <span style={{width:10,height:10,borderRadius:99,background:'#8e44ad'}} /> Bills: {pct(billsTotal, expenseTotal)}%
            </div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <span style={{width:10,height:10,borderRadius:99,background:'#2c3e50'}} /> Other: {pct(otherTotal, expenseTotal)}%
            </div>
          </div>
        </Section>
      </Row>
    </Container>
  );
};

export default Dashboard;