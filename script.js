const levels = [
    {
        id: 1,
        title: "1. Syntax Error",
        initialCode: `function greet() {\n  console.log("Hello, Bug Hunter!");\n// Ops, sepertinya ada yang kurang untuk menutup fungsi di bawah ini\n`,
        expectedSolution: (code) => {
            return code.includes('}') && !code.includes('SyntaxError');
        },
        trollMessage: "Error 404: Bracket '}' tidak ditemukan. Apakah dicuri kucing?",
        trollAction: "runaway" // Button runs away once
    },
    {
        id: 2,
        title: "2. Logic Bug",
        initialCode: `// Fungsi ini seharusnya menjumlahkan a dan b\nfunction add(a, b) {\n  return a - b; \n}`,
        expectedSolution: (code) => {
            return code.replace(/\s+/g, '').includes('returna+b;');
        },
        trollMessage: "Loh, matematika itu relatif kan? Kenapa harus ditambah?",
        trollAction: "assistant" // Assistant pops up
    },
    {
        id: 3,
        title: "3. Code Completion",
        initialCode: `// Buat array bernama 'angka' berisi angka 1 sampai 3\nconst angka = [1, 2, ];\nconsole.log(angka);`,
        expectedSolution: (code) => {
            const clean = code.replace(/\s+/g, '');
            return clean.includes('[1,2,3]') || clean.includes('1,2,3]');
        },
        trollMessage: "Hmm... kodenya terlalu bagus. Tapi aku tidak suka.",
        trollAction: "fake_load" // Loading stops at 99%
    },
    {
        id: 4,
        title: "4. Looping",
        initialCode: `// Buat loop dari 1 sampai 5\nfor (let i = 1; i <= ; i++) {\n  console.log(i);\n}`,
        expectedSolution: (code) => {
            const clean = code.replace(/\s+/g, '');
            return clean.includes('i<=5') || clean.includes('i<6');
        },
        trollMessage: "AWAS! Infinite loop terdeteksi! (Bercanda, kamu cuma salah ketik).",
        trollAction: "assistant"
    },
    {
        id: 5,
        title: "5. Conditionals",
        initialCode: `// Jika cuaca adalah "Hujan", maka bawaan adalah "Payung"\nlet cuaca = "Hujan";\nlet bawaan = "";\n\nif (cuaca === ) {\n  bawaan = "Payung";\n}\nconsole.log(bawaan);`,
        expectedSolution: (code) => {
            const clean = code.replace(/\s+/g, '');
            return clean.includes('==="Hujan"') || clean.includes("==='Hujan'");
        },
        trollMessage: "Menganalisis kondisi cuaca... Error: Hujan badai, tombol terpaksa kabur!",
        trollAction: "runaway"
    }
];

let currentLevel = 0;
let hasRunAway = false;
let isEvaluating = false;

const codeEditor = document.getElementById('code-editor');
const lineNumbers = document.getElementById('line-numbers');
const runBtn = document.getElementById('run-btn');
const consoleOutput = document.getElementById('console-output');
const trollAssistant = document.getElementById('troll-assistant');
const trollMessage = document.getElementById('troll-message');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingProgress = document.querySelector('.loading-progress');

// Sync Line Numbers
codeEditor.addEventListener('input', updateLineNumbers);
codeEditor.addEventListener('scroll', () => {
    lineNumbers.scrollTop = codeEditor.scrollTop;
});

function updateLineNumbers() {
    const lines = codeEditor.value.split('\n').length;
    let numbersHTML = '';
    for (let i = 1; i <= lines; i++) {
        numbersHTML += i + '<br>';
    }
    lineNumbers.innerHTML = numbersHTML;
}

function loadLevel(levelId) {
    if (isEvaluating) return;

    currentLevel = levelId - 1;
    const level = levels[currentLevel];
    
    codeEditor.value = level.initialCode;
    updateLineNumbers();
    
    document.getElementById('current-level').innerText = levelId;
    
    // Update sidebar active class
    document.querySelectorAll('.sidebar li').forEach((li, idx) => {
        if(idx === currentLevel) li.classList.add('active');
        else li.classList.remove('active');
    });

    consoleOutput.innerHTML = '';
    printConsole(`Memuat Level ${levelId}: ${level.title}...`);
    printConsole("Ready.", "normal");
    
    // Reset trolls
    runBtn.style.position = 'relative';
    runBtn.style.left = 'auto';
    runBtn.style.top = 'auto';
    hasRunAway = false;
    hideAssistant();
}

function printConsole(msg, type = "normal") {
    const p = document.createElement('div');
    p.className = type;
    p.innerText = "> " + msg;
    consoleOutput.appendChild(p);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function hideAssistant() {
    trollAssistant.classList.remove('visible');
}

function showAssistant(msg) {
    trollMessage.innerText = msg;
    trollAssistant.classList.add('visible');
    setTimeout(hideAssistant, 5000);
}

// Troll Mechanics
runBtn.addEventListener('mouseover', () => {
    const level = levels[currentLevel];
    if (level.trollAction === "runaway" && !hasRunAway) {
        hasRunAway = true;
        const btnRect = runBtn.getBoundingClientRect();
        
        // Make it fixed so it breaks out of flexbox properly
        runBtn.style.position = 'fixed'; 
        runBtn.style.zIndex = '1000';
        runBtn.style.transition = 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
        
        const newLeft = btnRect.left - 200;
        const newTop = btnRect.top + 100;

        runBtn.style.left = newLeft + "px";
        runBtn.style.top = newTop + "px";
        
        showAssistant("Oops! Tombolnya lari! Kejar kalau bisa 🏃‍♂️💨");
        
        // After 3 seconds, let it go back
        setTimeout(() => {
            runBtn.style.position = 'relative';
            runBtn.style.left = 'auto';
            runBtn.style.top = 'auto';
            runBtn.style.zIndex = 'auto';
        }, 3000);
    }
});

runBtn.addEventListener('click', () => {
    if(isEvaluating) return;
    
    const level = levels[currentLevel];
    const code = codeEditor.value;
    isEvaluating = true;

    if (level.trollAction === "fake_load") {
        loadingOverlay.classList.add('active');
        // Start load
        setTimeout(() => { loadingProgress.style.width = '99%'; }, 100);
        
        setTimeout(() => {
            loadingProgress.style.width = '100%';
            setTimeout(() => {
                loadingOverlay.classList.remove('active');
                loadingProgress.style.width = '0%';
                evaluateCode(code, level);
            }, 500);
        }, 5000); // Hang at 99% for 5 seconds
    } else if (level.trollAction === "assistant") {
        showAssistant(level.trollMessage);
        // Small delay to let the user read the troll message
        setTimeout(() => {
             evaluateCode(code, level);
        }, 1500);
    } else {
        evaluateCode(code, level);
    }
});

function evaluateCode(code, level) {
    consoleOutput.innerHTML = '';
    printConsole("Executing script.js...");
    let success = false;
    
    if(level.expectedSolution(code)) {
        success = true;
    }

    if (success) {
        document.body.classList.remove('shake');
        
        // Execute code visually for user (if safe)
        try {
            // Very naive way to capture console logs for the UI
            let logs = [];
            const originalLog = console.log;
            console.log = function(msg) { logs.push(msg); originalLog.apply(console, arguments); };
            
            // eval code
            new Function(code)();
            
            console.log = originalLog;
            
            if(logs.length > 0) {
                logs.forEach(log => printConsole(`[${log}]`, "normal"));
            }
        } catch(e) {
            // ignore eval errors if solution logic says it's correct
        }
        
        printConsole("Berhasil! Kodemu berjalan dengan baik (tumben).", "success");
        
        if (currentLevel < levels.length - 1) {
            printConsole("Memuat level berikutnya dalam 3 detik...", "success");
            setTimeout(() => {
                isEvaluating = false;
                loadLevel(level.id + 1);
            }, 3000);
        } else {
            printConsole("🎉 SELAMAT! Kamu telah mengalahkan Bug Hunter v2!", "success");
            showAssistant("Yah... padahal aku masih mau ngerjain kamu.");
            isEvaluating = false;
        }
    } else {
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 400);
        
        printConsole("=== ERROR ===", "error");
        printConsole(level.trollMessage, "error");
        
        try {
            new Function(code);
            // If no native error is thrown, simulate one
            printConsole("LogicError: Ekspektasi tidak sesuai dengan realita.", "error");
        } catch(e) {
            printConsole(e.toString(), "error");
        }
        isEvaluating = false;
    }
}

// Init
window.onload = () => {
    loadLevel(1);
};
