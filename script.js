const display = document.getElementById('result');
const expressionEl = document.getElementById('expression');

let current = '0';
let previous = '';
let operator = '';
let shouldReset = false;

function updateDisplay() {
  display.textContent = current;
  display.style.fontSize = current.length > 10 ? '24px' : '36px';
}

function inputDigit(digit) {
  if (shouldReset) {
    current = digit;
    shouldReset = false;
  } else {
    current = current === '0' ? digit : current + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (shouldReset) {
    current = '0.';
    shouldReset = false;
    updateDisplay();
    return;
  }
  if (!current.includes('.')) {
    current += '.';
    updateDisplay();
  }
}

function calculate(a, op, b) {
  const numA = parseFloat(a);
  const numB = parseFloat(b);
  switch (op) {
    case '+': return numA + numB;
    case '-': return numA - numB;
    case '×': return numA * numB;
    case '÷': return numB === 0 ? 'Error' : numA / numB;
    default: return numB;
  }
}

function handleOperator(nextOp) {
  if (operator && !shouldReset) {
    const result = calculate(previous, operator, current);
    current = String(result);
    if (current === 'Error') {
      expressionEl.textContent = '';
      updateDisplay();
      previous = '';
      operator = '';
      shouldReset = true;
      return;
    }
    // 避免浮点精度问题
    current = String(parseFloat(parseFloat(current).toPrecision(12)));
  }

  previous = current;
  operator = nextOp;
  shouldReset = true;
  expressionEl.textContent = `${previous} ${nextOp}`;
  updateDisplay();

  // 高亮当前运算符按钮
  document.querySelectorAll('.operator').forEach(b => b.classList.remove('active'));
  const activeBtn = document.querySelector(`[data-action="${nextOp}"]`);
  if (activeBtn) activeBtn.classList.add('active');
}

function handleEquals() {
  if (!operator) return;
  expressionEl.textContent = `${previous} ${operator} ${current} =`;
  const result = calculate(previous, operator, current);
  current = result === 'Error' ? 'Error' : String(parseFloat(parseFloat(result).toPrecision(12)));
  operator = '';
  previous = '';
  shouldReset = true;
  updateDisplay();
  document.querySelectorAll('.operator').forEach(b => b.classList.remove('active'));
}

function clear() {
  current = '0';
  previous = '';
  operator = '';
  shouldReset = false;
  expressionEl.textContent = '';
  updateDisplay();
  document.querySelectorAll('.operator').forEach(b => b.classList.remove('active'));
}

function toggleSign() {
  if (current === '0' || current === 'Error') return;
  current = String(-parseFloat(current));
  updateDisplay();
}

function percent() {
  if (current === 'Error') return;
  current = String(parseFloat(current) / 100);
  updateDisplay();
}

document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;

  if (current === 'Error' && action !== 'clear') {
    clear();
  }

  // 清除运算符高亮
  if (!'+-×÷'.includes(action)) {
    document.querySelectorAll('.operator').forEach(b => b.classList.remove('active'));
  }

  if (action >= '0' && action <= '9') {
    inputDigit(action);
  } else if (action === '.') {
    inputDecimal();
  } else if ('+-×÷'.includes(action)) {
    handleOperator(action);
  } else if (action === '=') {
    handleEquals();
  } else if (action === 'clear') {
    clear();
  } else if (action === 'toggle-sign') {
    toggleSign();
  } else if (action === 'percent') {
    percent();
  }
});

// 键盘支持
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
  else if (e.key === '.') inputDecimal();
  else if (e.key === '+') handleOperator('+');
  else if (e.key === '-') handleOperator('-');
  else if (e.key === '*') handleOperator('×');
  else if (e.key === '/') { e.preventDefault(); handleOperator('÷'); }
  else if (e.key === 'Enter' || e.key === '=') handleEquals();
  else if (e.key === 'Escape') clear();
  else if (e.key === 'Backspace') {
    if (current.length > 1) {
      current = current.slice(0, -1);
    } else {
      current = '0';
    }
    updateDisplay();
  }
  else if (e.key === '%') percent();
});
