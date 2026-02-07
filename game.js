// ===== PI DIGITS =====
const PI_DIGITS = '14159265358979323846264338327950288419716939937510';
let currentGame = null;

// ===== PARTICLES =====
(function initParticles(){
  const cvs = document.getElementById('particle-cvs');
  if(!cvs) return;
  const ctx = cvs.getContext('2d');
  let W,H;
  const dots = [];
  function resize(){W=cvs.width=window.innerWidth;H=cvs.height=window.innerHeight}
  resize(); window.addEventListener('resize',resize);
  for(let i=0;i<20;i++) dots.push({x:Math.random()*2000,y:Math.random()*2000,r:Math.random()*2+1,dx:(Math.random()-.5)*.3,dy:(Math.random()-.5)*.3,o:Math.random()*.15+.03});
  function draw(){
    ctx.clearRect(0,0,W,H);
    dots.forEach(d=>{
      d.x+=d.dx;d.y+=d.dy;
      if(d.x<0)d.x=W;if(d.x>W)d.x=0;if(d.y<0)d.y=H;if(d.y>H)d.y=0;
      ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(34,73,90,${d.o})`;ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

// ===== CONFETTI =====
function launchConfetti(){
  const cvs=document.getElementById('confetti-cvs');
  if(!cvs)return;
  const ctx=cvs.getContext('2d');
  cvs.width=window.innerWidth;cvs.height=window.innerHeight;
  const colors=['#22495A','#D8C7BD','#3b82f6','#22c55e','#f97316','#8b5cf6','#ec4899'];
  const pieces=[];
  for(let i=0;i<80;i++){
    pieces.push({
      x:cvs.width/2+Math.random()*200-100,y:cvs.height/2,
      vx:(Math.random()-.5)*12,vy:Math.random()*-14-4,
      w:Math.random()*8+4,h:Math.random()*6+3,
      c:colors[Math.floor(Math.random()*colors.length)],
      rot:Math.random()*360,rv:(Math.random()-.5)*10,
      g:.35,life:1
    });
  }
  let frame=0;
  function draw(){
    ctx.clearRect(0,0,cvs.width,cvs.height);
    let alive=false;
    pieces.forEach(p=>{
      if(p.life<=0)return;
      alive=true;
      p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.rot+=p.rv;p.life-=.008;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot*Math.PI/180);
      ctx.globalAlpha=Math.max(0,p.life);
      ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
    });
    if(alive&&frame<300){frame++;requestAnimationFrame(draw);}
    else{ctx.clearRect(0,0,cvs.width,cvs.height);}
  }
  draw();
}

// ===== SCREEN MANAGEMENT =====
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(id);
    screen.classList.add('active');
}

function goHome() {
    stopAllTimers();
    showScreen('main-menu');
    currentGame = null;
    updateTotalScore();
}

function startGame(game) {
    currentGame = game;
    showScreen('game-' + game);
    switch (game) {
        case 'memory': initMemory(); break;
        case 'quiz': initQuiz(); break;
        case 'estimate': initEstimate(); break;
        case 'wheel': initWheel(); break;
        case 'puzzle': initPuzzle(); break;
        case 'montecarlo': initMonteCarlo(); break;
    }
}

function replayGame() {
    if (currentGame) startGame(currentGame);
}

// ===== TIMER MANAGEMENT =====
let activeTimers = [];
function stopAllTimers() {
    activeTimers.forEach(t => clearInterval(t));
    activeTimers = [];
}

// ===== SCORE MANAGEMENT =====
function saveScore(game, score) {
    const scores = JSON.parse(localStorage.getItem('piGameScores') || '{}');
    if (!scores[game]) scores[game] = [];
    scores[game].push({ score, date: new Date().toLocaleDateString('tr-TR') });
    scores[game].sort((a, b) => b.score - a.score);
    scores[game] = scores[game].slice(0, 10);
    localStorage.setItem('piGameScores', JSON.stringify(scores));
    updateTotalScore();
}

function updateTotalScore() {
    const scores = JSON.parse(localStorage.getItem('piGameScores') || '{}');
    let total = 0;
    Object.values(scores).forEach(arr => { if (arr.length) total += arr[0].score; });
    document.getElementById('hdr-total-score').textContent = total;
}

function showScoreboard() {
    showScreen('scoreboard');
    const firstTab = document.querySelector('.score-tab');
    if (firstTab) { showScoreTab('memory', firstTab); }
}

function showScoreTab(game, btn) {
    document.querySelectorAll('.score-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const scores = JSON.parse(localStorage.getItem('piGameScores') || '{}');
    const gameScores = scores[game] || [];
    const list = document.getElementById('score-list');

    if (gameScores.length === 0) {
        list.innerHTML = '<div class="no-scores">Henüz skor yok. Oynamaya başla!</div>';
        return;
    }
    const medals = ['🥇', '🥈', '🥉'];
    list.innerHTML = gameScores.map((s, i) => `
        <div class="score-item">
            <span class="score-rank">${medals[i] || (i + 1) + '.'}</span>
            <span class="score-value">${s.score} puan</span>
            <span class="score-date">${s.date}</span>
        </div>
    `).join('');
}

function clearScores() {
    if (confirm('Tüm skorlar silinecek. Emin misiniz?')) {
        localStorage.removeItem('piGameScores');
        updateTotalScore();
        showScoreboard();
    }
}

function showResult(emoji, title, score, details) {
    document.getElementById('result-icon').textContent = emoji;
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-score').textContent = score;
    document.getElementById('result-details').innerHTML = details;
    showScreen('result-screen');
    if (score !== '0 puan') launchConfetti();
}

// =============================================
// ===== GAME 1: PI MEMORY =====
// =============================================
let memoryState = { level: 1, score: 0, showCount: 3, phase: 'show' };

function initMemory() {
    memoryState = { level: 1, score: 0, showCount: 3, phase: 'show' };
    updateMemoryUI();
    showMemoryDigits();
}

function updateMemoryUI() {
    document.getElementById('memory-level').textContent = memoryState.level;
    document.getElementById('memory-score').textContent = memoryState.score;
}

function showMemoryDigits() {
    memoryState.phase = 'show';
    const digits = PI_DIGITS.substring(0, memoryState.showCount);
    const display = document.getElementById('memory-display');
    const piReveal = document.getElementById('pi-reveal');
    piReveal.textContent = digits.split('').join(' ');

    display.innerHTML = digits.split('').map((d, i) => `
        <div class="digit-box revealed" style="animation-delay:${i * 0.08}s">${d}</div>
    `).join('');

    document.getElementById('memory-input').value = '';
    document.getElementById('memory-input').disabled = true;
    document.getElementById('memory-feedback').textContent = '';
    document.getElementById('memory-feedback').className = 'feedback info';
    document.getElementById('memory-feedback').textContent = `${memoryState.showCount} basamağı ezberle! 3 saniye...`;

    const delay = Math.min(3000 + memoryState.showCount * 300, 8000);
    setTimeout(() => {
        if (memoryState.phase !== 'show') return;
        memoryState.phase = 'input';
        display.innerHTML = digits.split('').map(() => `<div class="digit-box hidden-digit">?</div>`).join('');
        document.getElementById('memory-input').disabled = false;
        document.getElementById('memory-input').focus();
        document.getElementById('memory-feedback').textContent = 'Basamakları sırasıyla yaz!';
        piReveal.textContent = '? '.repeat(memoryState.showCount);
    }, delay);
}

function numpadInput(digit) {
    const input = document.getElementById('memory-input');
    if (!input.disabled) { input.value += digit; input.focus(); }
}
function numpadDelete() {
    const input = document.getElementById('memory-input');
    if (!input.disabled) { input.value = input.value.slice(0, -1); }
}

function checkMemory() {
    if (memoryState.phase !== 'input') return;
    const input = document.getElementById('memory-input').value.trim();
    const expected = PI_DIGITS.substring(0, memoryState.showCount);
    const display = document.getElementById('memory-display');
    const feedback = document.getElementById('memory-feedback');
    if (!input) return;

    let correct = true;
    const boxes = [];
    for (let i = 0; i < expected.length; i++) {
        const isCorrect = input[i] === expected[i];
        if (!isCorrect) correct = false;
        boxes.push(`<div class="digit-box ${isCorrect ? 'correct' : 'wrong'}">${input[i] || '?'}</div>`);
    }
    display.innerHTML = boxes.join('');

    if (correct) {
        const points = memoryState.showCount * 10;
        memoryState.score += points;
        memoryState.level++;
        memoryState.showCount = Math.min(memoryState.showCount + 1, 50);
        feedback.className = 'feedback correct';
        feedback.textContent = `Doğru! +${points} puan!`;
        updateMemoryUI();
        setTimeout(() => showMemoryDigits(), 1500);
    } else {
        feedback.className = 'feedback wrong';
        feedback.textContent = `Yanlış! Doğru cevap: ${expected}`;
        setTimeout(() => {
            saveScore('memory', memoryState.score);
            showResult(
                memoryState.score >= 100 ? '🏆' : memoryState.score >= 50 ? '👏' : '💪',
                memoryState.score >= 100 ? 'Muhteşem!' : memoryState.score >= 50 ? 'İyi İş!' : 'İyi Deneme!',
                memoryState.score + ' puan',
                `Seviye ${memoryState.level}'e kadar ulaştın!<br>Pi'nin ${memoryState.showCount - 1} basamağını ezberlemeyi başardın!`
            );
        }, 2000);
    }
}

document.addEventListener('keydown', e => { if (e.key === 'Enter' && currentGame === 'memory') checkMemory(); });

// =============================================
// ===== GAME 2: PI QUIZ =====
// =============================================
const quizQuestions = [
    { q:"Pi sayısının ilk 4 basamağı nedir?", options:["3.1415","3.1416","3.1425","3.1435"], correct:0 },
    { q:"Pi Günü hangi tarihte kutlanır?", options:["3 Ocak 14","14 Mart","31 Aralık","22 Temmuz"], correct:1 },
    { q:"Pi sayısı hangi türde bir sayıdır?", options:["Rasyonel sayı","Tam sayı","İrrasyonel sayı","Doğal sayı"], correct:2 },
    { q:"Bir çemberin çevresi hangi formülle hesaplanır?", options:["π × r","2 × π × r","π × r²","2 × π × r²"], correct:1 },
    { q:"Bir dairenin alanı hangi formülle hesaplanır?", options:["2 × π × r","π × d","π × r²","2 × π × r²"], correct:2 },
    { q:"Pi sayısının yaklaşık değeri olan 22/7 kesrine ne denir?", options:["Euler sabiti","Archimedes sabiti","Newton sabiti","Fibonacci sabiti"], correct:1 },
    { q:"Pi sayısının ondalık gösteriminde kaç basamak vardır?", options:["Yaklaşık 1 milyon","Tam olarak 3.14","Sonsuz basamak","Yaklaşık 1 milyar"], correct:2 },
    { q:"Çapı 10 cm olan bir çemberin çevresi yaklaşık kaç cm'dir?", options:["31.4 cm","62.8 cm","15.7 cm","314 cm"], correct:0 },
    { q:"Pi sayısını ilk olarak hangi matematikçi hesaplamıştır?", options:["Pythagoras","Euclid","Archimedes","Newton"], correct:2 },
    { q:"Yarıçapı 5 cm olan bir dairenin alanı yaklaşık kaç cm²'dir?", options:["31.4 cm²","50 cm²","78.5 cm²","157 cm²"], correct:2 },
    { q:"Pi Günü ilk kez hangi yılda kutlanmıştır?", options:["1975","1988","2000","2009"], correct:1 },
    { q:"Pi sayısı hangi Yunan harfiyle gösterilir?", options:["Alpha (α)","Sigma (σ)","Pi (π)","Omega (ω)"], correct:2 },
    { q:"Pi'nin 7. basamağı (ondalık kısmında) hangi rakamdır?", options:["5","2","6","9"], correct:1 },
    { q:"Yarım çemberin açısı kaç radyandır?", options:["π/2","π","2π","π/4"], correct:1 },
    { q:"Tam bir dairenin açısı kaç radyandır?", options:["π","2π","π/2","4π"], correct:1 }
];

let quizState = { questions:[], current:0, score:0, timer:null, timeLeft:0 };

function initQuiz() {
    stopAllTimers();
    const shuffled = [...quizQuestions].sort(() => Math.random() - 0.5);
    quizState = { questions: shuffled.slice(0, 10), current: 0, score: 0, timer: null, timeLeft: 15 };
    showQuestion();
}

function showQuestion() {
    const q = quizState.questions[quizState.current];
    document.getElementById('quiz-question-num').textContent = `${quizState.current + 1}/10`;
    document.getElementById('quiz-score').textContent = quizState.score;
    document.getElementById('quiz-question').textContent = q.q;
    document.getElementById('quiz-feedback').textContent = '';
    document.getElementById('quiz-feedback').className = 'feedback';
    document.getElementById('quiz-next').classList.add('hidden');

    document.getElementById('quiz-options').innerHTML = q.options.map((opt, i) => `
        <div class="quiz-option" onclick="selectQuizAnswer(${i})">${String.fromCharCode(65 + i)}) ${opt}</div>
    `).join('');

    quizState.timeLeft = 15;
    const fill = document.getElementById('quiz-timer-fill');
    fill.style.width = '100%';
    if (quizState.timer) clearInterval(quizState.timer);
    quizState.timer = setInterval(() => {
        quizState.timeLeft -= 0.1;
        fill.style.width = (quizState.timeLeft / 15 * 100) + '%';
        if (quizState.timeLeft <= 0) { clearInterval(quizState.timer); timeUpQuiz(); }
    }, 100);
    activeTimers.push(quizState.timer);
}

function selectQuizAnswer(index) {
    clearInterval(quizState.timer);
    const q = quizState.questions[quizState.current];
    const options = document.querySelectorAll('.quiz-option');
    const feedback = document.getElementById('quiz-feedback');
    options.forEach(opt => opt.classList.add('disabled'));
    options[q.correct].classList.add('correct-answer');

    if (index === q.correct) {
        const timeBonus = Math.round(quizState.timeLeft);
        const points = 10 + timeBonus;
        quizState.score += points;
        feedback.className = 'feedback correct';
        feedback.textContent = `Doğru! +${points} puan (${timeBonus} zaman bonusu)`;
    } else {
        options[index].classList.add('wrong-answer');
        feedback.className = 'feedback wrong';
        feedback.textContent = `Yanlış! Doğru cevap: ${q.options[q.correct]}`;
    }
    document.getElementById('quiz-score').textContent = quizState.score;
    if (quizState.current < 9) document.getElementById('quiz-next').classList.remove('hidden');
    else setTimeout(() => finishQuiz(), 1500);
}

function timeUpQuiz() {
    const q = quizState.questions[quizState.current];
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(opt => opt.classList.add('disabled'));
    options[q.correct].classList.add('correct-answer');
    document.getElementById('quiz-feedback').className = 'feedback wrong';
    document.getElementById('quiz-feedback').textContent = `Süre doldu! Doğru cevap: ${q.options[q.correct]}`;
    if (quizState.current < 9) document.getElementById('quiz-next').classList.remove('hidden');
    else setTimeout(() => finishQuiz(), 1500);
}

function nextQuestion() { quizState.current++; showQuestion(); }

function finishQuiz() {
    stopAllTimers();
    saveScore('quiz', quizState.score);
    showResult(
        quizState.score >= 150 ? '🏆' : quizState.score >= 100 ? '🌟' : '📚',
        quizState.score >= 150 ? 'Pi Uzmanı!' : quizState.score >= 100 ? 'Harika!' : 'Çalışmaya Devam!',
        quizState.score + ' puan',
        `10 soruluk yarışmayı tamamladın!`
    );
}

// =============================================
// ===== GAME 3: PI ESTIMATE =====
// =============================================
let estimateState = { round:0, score:0, problems:[], currentAnswer:0 };

function initEstimate() {
    estimateState = { round: 0, score: 0, problems: [], currentAnswer: 0 };
    generateEstimateProblems();
    showEstimateProblem();
}

function generateEstimateProblems() {
    const types = ['circumference','area','arcLength','sectorArea','circumference'];
    estimateState.problems = types.map(type => {
        const r = Math.floor(Math.random() * 15) + 3;
        const d = r * 2;
        switch (type) {
            case 'circumference':
                return { type, r, question:`Yarıçapı <strong>${r} cm</strong> olan çemberin çevresi kaç cm?`, answer:2*Math.PI*r, hint:`Çevre = 2πr`, unit:'cm' };
            case 'area':
                return { type, r, question:`Yarıçapı <strong>${r} cm</strong> olan dairenin alanı kaç cm²?`, answer:Math.PI*r*r, hint:`Alan = πr²`, unit:'cm²' };
            case 'arcLength':
                const a=[60,90,120,180][Math.floor(Math.random()*4)];
                return { type, r, angle:a, question:`Yarıçap <strong>${r} cm</strong>, açı <strong>${a}°</strong> — yay uzunluğu kaç cm?`, answer:(a/360)*2*Math.PI*r, hint:`Yay = (${a}/360)×2πr`, unit:'cm' };
            case 'sectorArea':
                const sa=[60,90,120,180][Math.floor(Math.random()*4)];
                return { type, r, angle:sa, question:`Yarıçap <strong>${r} cm</strong>, açı <strong>${sa}°</strong> — dilim alanı kaç cm²?`, answer:(sa/360)*Math.PI*r*r, hint:`Alan = (${sa}/360)×πr²`, unit:'cm²' };
            default:
                return { type:'circumference', r, question:`Çapı <strong>${d} cm</strong> olan çemberin çevresi kaç cm?`, answer:Math.PI*d, hint:`Çevre = πd`, unit:'cm' };
        }
    });
}

function showEstimateProblem() {
    const p = estimateState.problems[estimateState.round];
    document.getElementById('estimate-round').textContent = `${estimateState.round + 1}/5`;
    document.getElementById('estimate-score').textContent = estimateState.score;
    document.getElementById('estimate-problem').innerHTML = p.question + `<br><small style="color:var(--gray-400)">${p.hint}</small>`;
    document.getElementById('estimate-input').value = '';
    document.getElementById('estimate-feedback').textContent = '';
    document.getElementById('estimate-feedback').className = 'feedback';
    estimateState.currentAnswer = p.answer;
    drawEstimateCanvas(p);
    document.getElementById('estimate-input').focus();
}

function drawEstimateCanvas(p) {
    const canvas = document.getElementById('estimate-canvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height, cx = w/2, cy = h/2;
    const drawR = Math.min(w,h) * 0.35;
    ctx.clearRect(0,0,w,h);

    // Grid
    ctx.strokeStyle = 'rgba(34,73,90,.04)';ctx.lineWidth = 1;
    for(let i=0;i<w;i+=30){ ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke(); }

    if (p.type === 'circumference') {
        ctx.beginPath();ctx.arc(cx,cy,drawR,0,Math.PI*2);ctx.strokeStyle='#22495A';ctx.lineWidth=3;ctx.stroke();
        ctx.beginPath();ctx.arc(cx,cy,drawR,0,Math.PI*2);ctx.strokeStyle='rgba(34,73,90,.12)';ctx.lineWidth=10;ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+drawR,cy);ctx.strokeStyle='#D8C7BD';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='#22495A';ctx.font='bold 14px Outfit';ctx.fillText(`r = ${p.r} cm`,cx+drawR/2-25,cy-10);
    } else if (p.type === 'area') {
        ctx.beginPath();ctx.arc(cx,cy,drawR,0,Math.PI*2);ctx.fillStyle='rgba(34,73,90,.06)';ctx.fill();ctx.strokeStyle='#22495A';ctx.lineWidth=2;ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+drawR,cy);ctx.strokeStyle='#D8C7BD';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='#22495A';ctx.font='bold 14px Outfit';ctx.fillText(`r = ${p.r} cm`,cx+drawR/2-25,cy-10);
    } else {
        const startAngle = -Math.PI/2;
        const endAngle = startAngle + (p.angle * Math.PI / 180);
        if(p.type==='sectorArea'){ ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,drawR,startAngle,endAngle);ctx.closePath();ctx.fillStyle='rgba(34,73,90,.08)';ctx.fill(); }
        ctx.beginPath();ctx.arc(cx,cy,drawR,0,Math.PI*2);ctx.strokeStyle='rgba(34,73,90,.1)';ctx.lineWidth=1;ctx.stroke();
        ctx.beginPath();ctx.arc(cx,cy,drawR,startAngle,endAngle);ctx.strokeStyle='#22495A';ctx.lineWidth=4;ctx.stroke();
        ctx.strokeStyle='#D8C7BD';ctx.lineWidth=2;ctx.setLineDash([5,5]);
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(startAngle)*drawR,cy+Math.sin(startAngle)*drawR);ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(endAngle)*drawR,cy+Math.sin(endAngle)*drawR);ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();ctx.arc(cx,cy,30,startAngle,endAngle);ctx.strokeStyle='#f97316';ctx.lineWidth=2;ctx.stroke();
        ctx.fillStyle='#f97316';ctx.font='bold 13px Outfit';ctx.fillText(`${p.angle}°`,cx+35,cy-10);
        ctx.fillStyle='#22495A';ctx.font='bold 14px Outfit';ctx.fillText(`r = ${p.r} cm`,cx+10,cy+drawR/2+20);
    }
    ctx.beginPath();ctx.arc(cx,cy,4,0,Math.PI*2);ctx.fillStyle='#22495A';ctx.fill();
}

function checkEstimate() {
    const input = parseFloat(document.getElementById('estimate-input').value);
    if (isNaN(input)) return;
    const answer = estimateState.currentAnswer;
    const p = estimateState.problems[estimateState.round];
    const pctError = (Math.abs(input - answer) / answer) * 100;
    const feedback = document.getElementById('estimate-feedback');

    let points = pctError < 1 ? 50 : pctError < 5 ? 30 : pctError < 10 ? 20 : pctError < 20 ? 10 : 0;
    estimateState.score += points;

    if (points >= 30) {
        feedback.className = 'feedback correct';
        feedback.innerHTML = `Harika! Cevap: ${answer.toFixed(2)} ${p.unit} — Hata: %${pctError.toFixed(1)} — +${points} puan`;
    } else if (points > 0) {
        feedback.className = 'feedback info';
        feedback.innerHTML = `Fena değil! Cevap: ${answer.toFixed(2)} ${p.unit} — Hata: %${pctError.toFixed(1)} — +${points} puan`;
    } else {
        feedback.className = 'feedback wrong';
        feedback.innerHTML = `Uzak kaldın! Cevap: ${answer.toFixed(2)} ${p.unit} — Hata: %${pctError.toFixed(1)}`;
    }
    document.getElementById('estimate-score').textContent = estimateState.score;

    estimateState.round++;
    if (estimateState.round < 5) {
        setTimeout(() => showEstimateProblem(), 2000);
    } else {
        setTimeout(() => {
            saveScore('estimate', estimateState.score);
            showResult(
                estimateState.score >= 200 ? '🎯' : estimateState.score >= 100 ? '👏' : '💡',
                estimateState.score >= 200 ? 'Pi Ustası!' : estimateState.score >= 100 ? 'Güzel!' : 'Pratik Yap!',
                estimateState.score + ' puan',
                `5 sorudan ${estimateState.score} puan topladın!`
            );
        }, 2000);
    }
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && currentGame === 'estimate') checkEstimate(); });

// =============================================
// ===== GAME 4: PI WHEEL (NEW!) =====
// =============================================
const wheelCategories = [
    { name:'Formül', color:'#22495A', emoji:'📐' },
    { name:'Tarih', color:'#3b82f6', emoji:'📅' },
    { name:'Hesaplama', color:'#10b981', emoji:'🔢' },
    { name:'Doğru/Yanlış', color:'#f97316', emoji:'✅' },
    { name:'Basamak', color:'#8b5cf6', emoji:'🔍' },
    { name:'Bonus ×2', color:'#ec4899', emoji:'🌟' },
    { name:'Geometri', color:'#06b6d4', emoji:'📏' },
    { name:'Genel Kültür', color:'#eab308', emoji:'🧠' }
];

const wheelQuestionBank = {
    'Formül': [
        { q:"Bir çemberin çevresi hangi formülle hesaplanır?", opts:["πr","2πr","πr²","πd²"], c:1 },
        { q:"Bir dairenin alanı için doğru formül hangisidir?", opts:["2πr","πd","πr²","4πr"], c:2 },
        { q:"Bir kürenin hacmi hangi formülle bulunur?", opts:["4πr²","(4/3)πr³","2πr³","πr³"], c:1 },
        { q:"Bir silindirin hacmi hangi formülle hesaplanır?", opts:["πr²h","2πrh","πrh","(1/3)πr²h"], c:0 },
    ],
    'Tarih': [
        { q:"Pi Günü ilk kez hangi yılda kutlanmıştır?", opts:["1975","1988","2000","2015"], c:1 },
        { q:"Pi sayısını ilk hesaplayan matematikçi kimdir?", opts:["Newton","Archimedes","Euler","Gauss"], c:1 },
        { q:"UNESCO Pi Günü'nü resmi olarak ne zaman tanıdı?", opts:["2000","2010","2019","2022"], c:2 },
        { q:"Pi sembolünü ilk kullanan matematikçi kimdir?", opts:["Euler","William Jones","Archimedes","Leibniz"], c:1 },
    ],
    'Hesaplama': [
        { q:"π × 2 yaklaşık kaçtır?", opts:["6.28","3.14","9.42","12.56"], c:0 },
        { q:"Yarıçapı 7 olan çemberin çevresi yaklaşık?", opts:["21.99","43.98","153.94","87.96"], c:1 },
        { q:"π² yaklaşık kaçtır?", opts:["6.28","9.87","12.57","3.14"], c:1 },
        { q:"100 / π yaklaşık kaçtır?", opts:["31.83","33.33","30.00","28.57"], c:0 },
    ],
    'Doğru/Yanlış': [
        { q:"Pi rasyonel bir sayıdır. Doğru mu?", opts:["Doğru","Yanlış","Bazen doğru","Belirsiz"], c:1 },
        { q:"Pi tam olarak 22/7'ye eşittir. Doğru mu?", opts:["Doğru","Yanlış","Yaklaşık doğru","Tartışmalı"], c:1 },
        { q:"Pi'nin ondalık gösterimi sonsuza kadar devam eder.", opts:["Doğru","Yanlış","1 milyonda biter","Bilinmiyor"], c:0 },
        { q:"Pi'nin basamaklarında tekrar eden bir desen vardır.", opts:["Evet, var","Hayır, yoktur","6 basamakta bir","Henüz bulunmadı"], c:1 },
    ],
    'Basamak': [
        { q:"Pi'nin ondalık kısmının ilk 3 basamağı nedir?", opts:["141","314","159","142"], c:0 },
        { q:"Pi'nin 4. ve 5. ondalık basamağı nedir?", opts:["59","51","92","15"], c:0 },
        { q:"Pi'nin ilk 6 ondalık basamağı nedir?", opts:["141592","314159","141593","159265"], c:0 },
        { q:"Pi'nin 10. ondalık basamağı hangi rakamdır?", opts:["3","5","8","2"], c:1 },
    ],
    'Geometri': [
        { q:"Çapı 14 cm olan çemberin çevresi yaklaşık?", opts:["43.98 cm","87.96 cm","21.99 cm","31.42 cm"], c:0 },
        { q:"Yarıçapı 3 cm olan dairenin alanı yaklaşık?", opts:["18.85 cm²","28.27 cm²","9.42 cm²","37.70 cm²"], c:1 },
        { q:"Bir yarım çemberin açısı kaç radyandır?", opts:["π","2π","π/2","π/4"], c:0 },
        { q:"Bir çeyrek dairenin açısı kaç derecedir?", opts:["45°","60°","90°","180°"], c:2 },
    ],
    'Genel Kültür': [
        { q:"Pi sayısı hangi Yunan harfinden gelir?", opts:["Alpha","Sigma","Pi","Omega"], c:2 },
        { q:"Pi Günü'nde geleneksel olarak ne yenir?", opts:["Kek","Turta (Pie)","Pizza","Pasta"], c:1 },
        { q:"Pi'nin en çok basamağını ezberleyen kişi kaç basamak biliyordu?", opts:["~1.000","~10.000","~70.000","~100.000"], c:2 },
        { q:"Hangi bilim dalı Pi'yi en çok kullanır?", opts:["Fizik","Tarih","Edebiyat","Felsefe"], c:0 },
    ],
    'Bonus ×2': [] // Uses random from other categories
};

let wheelState = { round:0, score:0, spinning:false, angle:0, selectedCat:null };

function initWheel() {
    wheelState = { round:0, score:0, spinning:false, angle:0, selectedCat:null };
    document.getElementById('wheel-round').textContent = '1/8';
    document.getElementById('wheel-score').textContent = '0';
    document.getElementById('wheel-spin-btn').classList.remove('hidden');
    document.getElementById('wheel-question-area').classList.add('hidden');
    drawWheel(0);
}

function drawWheel(rotation) {
    const canvas = document.getElementById('wheel-canvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const cx = w/2, cy = h/2, R = w/2 - 10;
    const sliceAngle = (2 * Math.PI) / wheelCategories.length;

    ctx.clearRect(0,0,w,h);

    // Shadow
    ctx.beginPath();ctx.arc(cx,cy+4,R+2,0,Math.PI*2);
    ctx.fillStyle='rgba(0,0,0,.08)';ctx.fill();

    wheelCategories.forEach((cat, i) => {
        const start = rotation + i * sliceAngle;
        const end = start + sliceAngle;

        // Slice
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,start,end);ctx.closePath();
        ctx.fillStyle = cat.color;ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2;ctx.stroke();

        // Text
        const mid = start + sliceAngle / 2;
        const tx = cx + Math.cos(mid) * R * 0.6;
        const ty = cy + Math.sin(mid) * R * 0.6;

        ctx.save();ctx.translate(tx,ty);ctx.rotate(mid + Math.PI/2);
        ctx.fillStyle='#fff';ctx.font='bold 13px Outfit';ctx.textAlign='center';
        ctx.fillText(cat.emoji, 0, -6);
        ctx.font='600 10px Outfit';
        ctx.fillText(cat.name, 0, 8);
        ctx.restore();
    });

    // Center circle
    ctx.beginPath();ctx.arc(cx,cy,22,0,Math.PI*2);
    ctx.fillStyle='#fff';ctx.fill();
    ctx.strokeStyle='rgba(34,73,90,.15)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#22495A';ctx.font='bold 16px Caudex';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('π',cx,cy);
}

function spinWheel() {
    if (wheelState.spinning) return;
    wheelState.spinning = true;
    document.getElementById('wheel-spin-btn').classList.add('hidden');
    document.getElementById('wheel-question-area').classList.add('hidden');

    const spinAmount = Math.PI * 6 + Math.random() * Math.PI * 4; // 3-5 full rotations
    const duration = 3000;
    const startAngle = wheelState.angle;
    const targetAngle = startAngle + spinAmount;
    const startTime = Date.now();

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentAngle = startAngle + (targetAngle - startAngle) * eased;

        drawWheel(currentAngle);

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            wheelState.angle = currentAngle;
            wheelState.spinning = false;

            // Determine which slice the pointer (top) lands on
            const sliceAngle = (2 * Math.PI) / wheelCategories.length;
            const normalizedAngle = ((currentAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
            // Pointer is at top (-π/2)
            const pointerAngle = ((-Math.PI/2 - normalizedAngle) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
            const sliceIndex = Math.floor(pointerAngle / sliceAngle);
            const cat = wheelCategories[sliceIndex % wheelCategories.length];

            wheelState.selectedCat = cat;
            showWheelQuestion(cat);
        }
    }
    requestAnimationFrame(animate);
}

function showWheelQuestion(cat) {
    document.getElementById('wheel-question-area').classList.remove('hidden');
    document.getElementById('wheel-category').textContent = `${cat.emoji} ${cat.name}`;

    let isBonus = cat.name === 'Bonus ×2';
    let questionPool;

    if (isBonus) {
        // Pick from random category
        const otherCats = Object.keys(wheelQuestionBank).filter(k => k !== 'Bonus ×2' && wheelQuestionBank[k].length > 0);
        const randomCat = otherCats[Math.floor(Math.random() * otherCats.length)];
        questionPool = wheelQuestionBank[randomCat];
        document.getElementById('wheel-category').textContent = `🌟 BONUS ×2 — ${randomCat}`;
    } else {
        questionPool = wheelQuestionBank[cat.name];
    }

    if (!questionPool || questionPool.length === 0) {
        // Fallback
        questionPool = wheelQuestionBank['Hesaplama'];
    }

    const q = questionPool[Math.floor(Math.random() * questionPool.length)];

    document.getElementById('wheel-question').textContent = q.q;
    document.getElementById('wheel-feedback').textContent = '';
    document.getElementById('wheel-feedback').className = 'feedback';

    document.getElementById('wheel-options').innerHTML = q.opts.map((opt, i) => `
        <div class="quiz-option" onclick="answerWheelQuestion(${i}, ${q.c}, ${isBonus})">${String.fromCharCode(65 + i)}) ${opt}</div>
    `).join('');
}

function answerWheelQuestion(selected, correct, isBonus) {
    const options = document.querySelectorAll('#wheel-options .quiz-option');
    const feedback = document.getElementById('wheel-feedback');
    options.forEach(o => o.classList.add('disabled'));
    options[correct].classList.add('correct-answer');

    if (selected === correct) {
        const points = isBonus ? 30 : 15;
        wheelState.score += points;
        feedback.className = 'feedback correct';
        feedback.textContent = `Doğru! +${points} puan${isBonus ? ' (Bonus ×2!)' : ''}`;
    } else {
        options[selected].classList.add('wrong-answer');
        feedback.className = 'feedback wrong';
        feedback.textContent = `Yanlış! Doğru cevap: ${options[correct].textContent.substring(3)}`;
    }

    document.getElementById('wheel-score').textContent = wheelState.score;
    wheelState.round++;

    if (wheelState.round < 8) {
        document.getElementById('wheel-round').textContent = `${wheelState.round + 1}/8`;
        setTimeout(() => {
            document.getElementById('wheel-question-area').classList.add('hidden');
            document.getElementById('wheel-spin-btn').classList.remove('hidden');
        }, 1800);
    } else {
        setTimeout(() => {
            saveScore('wheel', wheelState.score);
            showResult(
                wheelState.score >= 100 ? '🎡' : wheelState.score >= 60 ? '🌟' : '🎲',
                wheelState.score >= 100 ? 'Çark Şampiyonu!' : wheelState.score >= 60 ? 'Harika!' : 'İyi Deneme!',
                wheelState.score + ' puan',
                `8 turda ${wheelState.score} puan topladın!`
            );
        }, 2000);
    }
}

// =============================================
// ===== GAME 5: PUZZLE =====
// =============================================
let puzzleState = { level:1, score:0, digitCount:5, correctOrder:[], currentSlots:[] };

function initPuzzle() {
    puzzleState = { level:1, score:0, digitCount:5, correctOrder:[], currentSlots:[] };
    updatePuzzleUI();
    generatePuzzle();
}

function updatePuzzleUI() {
    document.getElementById('puzzle-level').textContent = puzzleState.level;
    document.getElementById('puzzle-score').textContent = puzzleState.score;
}

function generatePuzzle() {
    const start = (puzzleState.level - 1) * puzzleState.digitCount;
    const digits = PI_DIGITS.substring(start, start + puzzleState.digitCount).split('');
    puzzleState.correctOrder = [...digits];
    puzzleState.currentSlots = new Array(digits.length).fill(null);

    document.getElementById('puzzle-slots').innerHTML = digits.map((_, i) => `
        <div class="puzzle-slot" data-index="${i}" ondrop="dropPiece(event)" ondragover="dragOver(event)" ondragleave="dragLeave(event)" onclick="removeFromSlot(${i})"></div>
    `).join('');

    const shuffled = [...digits].sort(() => Math.random() - 0.5);
    document.getElementById('puzzle-pieces').innerHTML = shuffled.map((d, i) => `
        <div class="puzzle-piece" draggable="true" data-digit="${d}" data-id="${i}" ondragstart="dragStart(event)" onclick="clickPiece(this)">${d}</div>
    `).join('');

    document.getElementById('puzzle-feedback').textContent = '';
    document.getElementById('puzzle-feedback').className = 'feedback';
}

function dragStart(e) { e.dataTransfer.setData('text/plain', e.target.dataset.id); }
function dragOver(e) { e.preventDefault(); e.target.classList.add('drag-over'); }
function dragLeave(e) { e.target.classList.remove('drag-over'); }
function dropPiece(e) {
    e.preventDefault(); e.target.classList.remove('drag-over');
    const pieceId = e.dataTransfer.getData('text/plain');
    const piece = document.querySelector(`.puzzle-piece[data-id="${pieceId}"]`);
    const slotIndex = parseInt(e.target.dataset.index);
    if (piece && !puzzleState.currentSlots[slotIndex]) {
        puzzleState.currentSlots[slotIndex] = piece.dataset.digit;
        e.target.textContent = piece.dataset.digit;
        e.target.classList.add('filled');
        piece.classList.add('placed');
    }
}

let selectedPiece = null;
function clickPiece(el) {
    if (el.classList.contains('placed')) return;
    document.querySelectorAll('.puzzle-piece').forEach(p => p.style.outline = 'none');
    el.style.outline = '3px solid var(--teal)';
    selectedPiece = el;
    const firstEmpty = puzzleState.currentSlots.findIndex(s => s === null);
    if (firstEmpty !== -1) placeInSlot(firstEmpty, el);
}

function placeInSlot(index, piece) {
    if (!piece) piece = selectedPiece;
    if (!piece || puzzleState.currentSlots[index] !== null) return;
    puzzleState.currentSlots[index] = piece.dataset.digit;
    const slot = document.querySelector(`.puzzle-slot[data-index="${index}"]`);
    slot.textContent = piece.dataset.digit;
    slot.classList.add('filled');
    piece.classList.add('placed');
    piece.style.outline = 'none';
    selectedPiece = null;
}

function removeFromSlot(index) {
    if (puzzleState.currentSlots[index] === null) return;
    const digit = puzzleState.currentSlots[index];
    puzzleState.currentSlots[index] = null;
    const slot = document.querySelector(`.puzzle-slot[data-index="${index}"]`);
    slot.textContent = '';
    slot.classList.remove('filled', 'correct', 'wrong');
    const pieces = document.querySelectorAll('.puzzle-piece.placed');
    for (const p of pieces) { if (p.dataset.digit === digit) { p.classList.remove('placed'); break; } }
}

function checkPuzzle() {
    const slots = document.querySelectorAll('.puzzle-slot');
    const feedback = document.getElementById('puzzle-feedback');
    let allCorrect = true, allFilled = true;

    puzzleState.currentSlots.forEach((digit, i) => {
        if (digit === null) { allFilled = false; return; }
        if (digit === puzzleState.correctOrder[i]) { slots[i].classList.add('correct'); slots[i].classList.remove('wrong'); }
        else { slots[i].classList.add('wrong'); slots[i].classList.remove('correct'); allCorrect = false; }
    });

    if (!allFilled) { feedback.className = 'feedback info'; feedback.textContent = 'Önce tüm slotları doldur!'; return; }

    if (allCorrect) {
        const points = puzzleState.digitCount * 15;
        puzzleState.score += points;
        puzzleState.level++;
        puzzleState.digitCount = Math.min(puzzleState.digitCount + 1, 10);
        feedback.className = 'feedback correct';
        feedback.textContent = `Mükemmel! +${points} puan!`;
        updatePuzzleUI();

        if (puzzleState.level > 5) {
            setTimeout(() => {
                saveScore('puzzle', puzzleState.score);
                showResult('🧩', 'Puzzle Ustası!', puzzleState.score + ' puan', `5 seviyeyi tamamladın!`);
            }, 1500);
        } else {
            setTimeout(() => generatePuzzle(), 1500);
        }
    } else {
        feedback.className = 'feedback wrong';
        feedback.textContent = 'Bazı basamaklar yanlış! Tekrar dene.';
        setTimeout(() => {
            slots.forEach((slot, i) => { if (slot.classList.contains('wrong')) removeFromSlot(i); });
            feedback.textContent = ''; feedback.className = 'feedback';
        }, 1500);
    }
}

// =============================================
// ===== GAME 6: MONTE CARLO =====
// =============================================
let mcState = { points:[], inside:0, outside:0, canvas:null, ctx:null };

function initMonteCarlo() {
    mcState = { points:[], inside:0, outside:0 };
    const canvas = document.getElementById('mc-canvas');
    mcState.canvas = canvas;
    mcState.ctx = canvas.getContext('2d');
    drawMCBase();
    updateMCStats();
    canvas.onclick = function(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        addSingleMCPoint((e.clientX - rect.left) * scaleX / canvas.width, (e.clientY - rect.top) * scaleY / canvas.height);
    };
}

function drawMCBase() {
    const ctx = mcState.ctx;
    const w = mcState.canvas.width, h = mcState.canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='rgba(34,73,90,.1)';ctx.lineWidth=2;ctx.strokeRect(2,2,w-4,h-4);
    ctx.beginPath();ctx.arc(w/2,h/2,w/2-2,0,Math.PI*2);ctx.strokeStyle='rgba(34,73,90,.2)';ctx.lineWidth=2;ctx.stroke();
    mcState.points.forEach(p => {
        ctx.beginPath();ctx.arc(p.x*w,p.y*h,2,0,Math.PI*2);
        ctx.fillStyle=p.inside?'rgba(16,185,129,.7)':'rgba(239,68,68,.5)';ctx.fill();
    });
}

function addSingleMCPoint(x, y) {
    const dist = Math.sqrt((x-.5)**2+(y-.5)**2);
    const inside = dist <= .5;
    if(inside) mcState.inside++; else mcState.outside++;
    mcState.points.push({x,y,inside});
    const ctx=mcState.ctx,w=mcState.canvas.width,h=mcState.canvas.height;
    ctx.beginPath();ctx.arc(x*w,y*h,3,0,Math.PI*2);
    ctx.fillStyle=inside?'rgba(16,185,129,.7)':'rgba(239,68,68,.5)';ctx.fill();
    updateMCStats();
}

function addMCPoints(count) { for(let i=0;i<count;i++) addSingleMCPoint(Math.random(),Math.random()); }

function resetMC() {
    mcState.points=[];mcState.inside=0;mcState.outside=0;
    drawMCBase();updateMCStats();
}

function updateMCStats() {
    const total = mcState.inside + mcState.outside;
    document.getElementById('mc-points').textContent = total;
    document.getElementById('mc-inside').textContent = mcState.inside;
    document.getElementById('mc-outside').textContent = mcState.outside;
    if (total > 0) {
        const estimate = 4 * mcState.inside / total;
        const error = Math.abs(estimate - Math.PI);
        document.getElementById('mc-estimate').textContent = estimate.toFixed(6);
        document.getElementById('mc-pi-value').textContent = estimate.toFixed(4);
        document.getElementById('mc-error').textContent = error.toFixed(6);
    } else {
        document.getElementById('mc-estimate').textContent = '-';
        document.getElementById('mc-pi-value').textContent = '?';
        document.getElementById('mc-error').textContent = '-';
    }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    updateTotalScore();
    document.getElementById('estimate-input').addEventListener('keydown', e => { if(e.key==='Enter')checkEstimate(); });
});
