const $ = id => document.getElementById(id);
const STORAGE_KEY = 'moneywise_transactions_v1';
const GOAL_KEY = 'moneywise_goal_v1';
const categories = ['Pocket money','Food & snacks','Travel','Books','Entertainment','Gifts','Other'];
const colors = ['#2b805b','#e29a62','#7187c5','#b6a0ce','#d2bd65','#5da9a0','#a0aaa4'];
let transactions = load(STORAGE_KEY, []);
let goal = load(GOAL_KEY, null);
let toastTimer;

function load(key, fallback){ try { const value=localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } }
function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); localStorage.setItem(GOAL_KEY, JSON.stringify(goal)); }
function money(value){ return '₹' + Number(value || 0).toLocaleString('en-IN',{minimumFractionDigits:0,maximumFractionDigits:2}); }
function localISODate(date=new Date()){ const d=new Date(date.getTime()-date.getTimezoneOffset()*60000); return d.toISOString().slice(0,10); }
function validDate(s){ if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(s)) return false; const d=new Date(s+'T00:00:00'); return !Number.isNaN(d.getTime()) && localISODate(d)===s; }
function escapeHTML(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function showToast(message){ const el=$('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2300); }
function totals(){ const income=transactions.filter(t=>t.type==='in').reduce((s,t)=>s+t.amount,0); const expense=transactions.filter(t=>t.type==='out').reduce((s,t)=>s+t.amount,0); return {income,expense,balance:income-expense}; }

function init(){
  $('todayLabel').textContent=new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  $('entryCategory').innerHTML=categories.map(c=>`<option>${c}</option>`).join('');
  $('categoryFilter').innerHTML='<option value="">All categories</option>'+categories.map(c=>`<option>${c}</option>`).join('');
  $('entryDate').value=localISODate();
  render();
  $('openAdd').addEventListener('click',()=>openTransaction());
  $('editGoal').addEventListener('click',openGoal);
  $('transactionForm').addEventListener('submit',saveTransaction);
  $('goalForm').addEventListener('submit',saveGoal);
  ['searchInput','categoryFilter','fromDate','toDate'].forEach(id=>$(id).addEventListener('input',renderTransactions));
  $('clearFilters').addEventListener('click',()=>{['searchInput','categoryFilter','fromDate','toDate'].forEach(id=>$(id).value='');renderTransactions();});
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
}
function render(){ renderStats(); renderChart(); renderGoal(); renderAlerts(); renderTransactions(); }
function renderStats(){ const t=totals(); $('totalIncome').textContent=money(t.income); $('totalExpense').textContent=money(t.expense); $('balance').textContent=money(t.balance); }
function renderChart(){
  const sums={}; transactions.filter(t=>t.type==='out').forEach(t=>sums[t.category]=(sums[t.category]||0)+t.amount);
  const entries=Object.entries(sums).sort((a,b)=>b[1]-a[1]); const total=entries.reduce((s,e)=>s+e[1],0);
  $('chartTotal').textContent=money(total); const canvas=$('spendingChart'),ctx=canvas.getContext('2d'); ctx.clearRect(0,0,220,220);
  if(!total){ctx.beginPath();ctx.arc(110,110,79,0,Math.PI*2);ctx.strokeStyle='#edf1ee';ctx.lineWidth=22;ctx.stroke();$('chartLegend').innerHTML='<p class="empty-copy">Add an expense to see your breakdown.</p>';return;}
  let start=-Math.PI/2; entries.forEach(([name,value],i)=>{const end=start+(value/total)*Math.PI*2;ctx.beginPath();ctx.arc(110,110,79,start,end);ctx.strokeStyle=colors[categories.indexOf(name)%colors.length];ctx.lineWidth=22;ctx.lineCap='butt';ctx.stroke();start=end;});
  $('chartLegend').innerHTML=entries.map(([name,value])=>`<div class="legend-item"><span class="legend-dot" style="background:${colors[categories.indexOf(name)%colors.length]}"></span><span>${escapeHTML(name)}</span><b>${Math.round(value/total*100)}%</b></div>`).join('');
}
function renderGoal(){
  const t=totals(),g=goal;
  if(!g){$('goalName').textContent='My savings goal';$('goalSaved').textContent=money(0);$('goalTarget').textContent='of ₹0';$('goalProgress').style.width='0%';$('goalPercent').textContent='0% complete';$('goalDate').textContent='Set a target date';$('goalRemaining').textContent='Set a goal to start tracking your progress.';return;}
  const saved=Math.max(0,t.balance),pct=Math.min(100,saved/g.amount*100),remaining=Math.max(0,g.amount-saved);
  $('goalName').textContent=g.title;$('goalSaved').textContent=money(saved);$('goalTarget').textContent='of '+money(g.amount);$('goalProgress').style.width=pct+'%';$('goalPercent').textContent=Math.round(pct)+'% complete';$('goalDate').textContent='Target: '+new Date(g.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  $('goalRemaining').textContent=remaining===0?'🎉 Goal reached! Great work.':money(remaining)+' left to reach your goal.';
}
function renderAlerts(){
  const alerts=[];const t=totals();
  if(goal){const remaining=Math.max(0,goal.amount-Math.max(0,t.balance));const today=new Date();today.setHours(0,0,0,0);const target=new Date(goal.date+'T00:00:00');const days=Math.ceil((target-today)/86400000);
    if(remaining===0)alerts.push(['◎','Goal achieved',`You have reached your ${escapeHTML(goal.title)} savings target. Nice work!`]);
    else if(days>0)alerts.push(['◎','Your daily savings plan',`Save ${money(remaining/days)} a day to reach your goal in ${days} day${days===1?'':'s'}.`]);
    else alerts.push(['◎','Your goal date has passed',`${money(remaining)} is still needed for ${escapeHTML(goal.title)}. Consider updating your target date.`]);
  }else alerts.push(['◎','Your savings plan','Set a savings goal and deadline to get a daily savings suggestion.']);
  const expenses=transactions.filter(x=>x.type==='out');const total=expenses.reduce((s,x)=>s+x.amount,0);
  if(total){const sums={};expenses.forEach(x=>sums[x.category]=(sums[x.category]||0)+x.amount);const top=Object.entries(sums).sort((a,b)=>b[1]-a[1])[0];alerts.push(['◷','Your biggest spending category',`${top[0]} are ${Math.round(top[1]/total*100)}% of your spending (${money(top[1])} of ${money(total)}).`]);}
  else alerts.push(['◷','Your spending pattern','Add expenses to discover which category takes the biggest share.']);
  $('alerts').innerHTML=alerts.map(a=>`<div class="alert-card"><span class="alert-symbol">${a[0]}</span><div><b>${a[1]}</b><p>${a[2]}</p></div></div>`).join('');
}
function renderTransactions(){
  const search=$('searchInput').value.trim().toLowerCase(),cat=$('categoryFilter').value,from=$('fromDate').value,to=$('toDate').value;
  let list=transactions.filter(t=>(!search||`${t.note} ${t.category} ${t.type}`.toLowerCase().includes(search))&&(!cat||t.category===cat)&&(!from||t.date>=from)&&(!to||t.date<=to)).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
  $('recordCount').textContent=`${list.length} record${list.length===1?'':'s'}`;
  $('transactionRows').innerHTML=list.length?list.map(t=>`<tr><td><span class="type-icon ${t.type}">${t.type==='in'?'↙':'↗'}</span>${escapeHTML(t.note||t.category)}</td><td>${new Date(t.date+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td><td><span class="category-chip">${escapeHTML(t.category)}</span></td><td class="${t.type==='in'?'amount-in':'amount-out'}">${t.type==='in'?'+':'−'}${money(t.amount)}</td><td class="row-actions"><button data-edit="${t.id}" aria-label="Edit transaction">Edit</button><button data-delete="${t.id}" aria-label="Delete transaction">Delete</button></td></tr>`).join(''):'<tr><td colspan="5" class="empty-row">No matching transactions found.</td></tr>';
  $('transactionRows').querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>openTransaction(b.dataset.edit)));
  $('transactionRows').querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>deleteTransaction(b.dataset.delete)));
}
function openTransaction(id){
  $('transactionForm').reset();$('formError').textContent='';$('transactionId').value='';$('entryDate').value=localISODate();$('transactionModalTitle').textContent='Add transaction';
  if(id){const t=transactions.find(x=>x.id===id);if(!t)return;$('transactionId').value=t.id;$('entryDate').value=t.date;$('entryType').value=t.type;$('entryCategory').value=t.category;$('entryAmount').value=t.amount;$('entryNote').value=t.note;$('transactionModalTitle').textContent='Edit transaction';}
  $('transactionDialog').showModal();
}
function saveTransaction(e){
  e.preventDefault();const date=$('entryDate').value,type=$('entryType').value,category=$('entryCategory').value,amount=Number($('entryAmount').value),note=$('entryNote').value.trim(),id=$('transactionId').value;
  if(!validDate(date)){$('formError').textContent='Please enter a valid date.';return;}
  if(!categories.includes(category)){$('formError').textContent='Please choose a valid category.';return;}
  if(!Number.isFinite(amount)||amount<=0){$('formError').textContent='Amount must be greater than ₹0.';return;}
  if(date>localISODate()){$('formError').textContent='Please choose today or an earlier date.';return;}
  const record={id:id||`${Date.now()}-${Math.random().toString(16).slice(2)}`,date,type,category,amount,note,createdAt:Date.now()};
  if(id){const i=transactions.findIndex(x=>x.id===id);if(i>=0)transactions[i]=record;}else transactions.push(record);
  save();$('transactionDialog').close();render();showToast(id?'Transaction updated':'Transaction saved');
}
function deleteTransaction(id){const t=transactions.find(x=>x.id===id);if(!t)return;if(!confirm(`Delete this ${t.type==='in'?'received money':'expense'} entry?`))return;transactions=transactions.filter(x=>x.id!==id);save();render();showToast('Transaction deleted');}
function openGoal(){
  $('goalForm').reset();$('goalError').textContent='';
  if(goal){$('goalTitleInput').value=goal.title;$('goalAmountInput').value=goal.amount;$('goalDateInput').value=goal.date;}
  $('goalDateInput').min=localISODate();$('goalDialog').showModal();
}
function saveGoal(e){
  e.preventDefault();const title=$('goalTitleInput').value.trim(),amount=Number($('goalAmountInput').value),date=$('goalDateInput').value;
  if(!title){$('goalError').textContent='Please give your goal a name.';return;}
  if(!Number.isFinite(amount)||amount<=0){$('goalError').textContent='Target amount must be greater than ₹0.';return;}
  if(!validDate(date)||date<localISODate()){$('goalError').textContent='Choose today or a future target date.';return;}
  goal={title,amount,date};save();$('goalDialog').close();render();showToast('Savings goal updated');
}
init();
