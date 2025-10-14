let game = new ChessBoard();
let selectedSquare = null;
let possibleMoves = [];
let aiPlayer = new ChessAI('medium');
let gameMode = 'twoPlayer';
let aiThinking = false;

function initGame() {
    renderBoard();
    updateGameInfo();
    setupEventListeners();
}

function renderBoard() {
    const boardElement = document.getElementById('chessBoard');
    boardElement.innerHTML = '';
    
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.className = 'square';
            square.className += (row + col) % 2 === 0 ? ' light' : ' dark';
            
            const piece = game.getPiece([row, col]);
            if (piece) {
                const pieceSpan = document.createElement('span');
                pieceSpan.textContent = piece.getSymbol();
                pieceSpan.className = `piece-${piece.color}`;
                square.appendChild(pieceSpan);
            }
            
            if (selectedSquare && selectedSquare[0] === row && selectedSquare[1] === col) {
                square.classList.add('selected');
            }
            
            if (possibleMoves.some(([r, c]) => r === row && c === col)) {
                square.classList.add('possible-move');
            }
            
            if (game.isCheck(game.currentTurn)) {
                const kingPiece = game.getPiece([row, col]);
                if (kingPiece && kingPiece.type === 'king' && kingPiece.color === game.currentTurn) {
                    square.classList.add('check');
                }
            }
            
            square.addEventListener('click', () => handleSquareClick(row, col));
            square.addEventListener('touchstart', (e) => {
                e.preventDefault();
                handleSquareClick(row, col);
            }, { passive: false });
            
            boardElement.appendChild(square);
        }
    }
}

function handleSquareClick(row, col) {
    if (aiThinking) return;
    
    if (gameMode === 'vsAI' && game.currentTurn === 'black') {
        return;
    }
    
    const clickedPiece = game.getPiece([row, col]);
    
    if (selectedSquare) {
        if (possibleMoves.some(([r, c]) => r === row && c === col)) {
            const result = game.movePiece(selectedSquare, [row, col]);
            
            if (result.success) {
                selectedSquare = null;
                possibleMoves = [];
                renderBoard();
                updateGameInfo();
                updateMoveHistory();
                updateCapturedPieces();
                
                if (!checkGameOver() && gameMode === 'vsAI' && game.currentTurn === 'black') {
                    setTimeout(makeAIMove, 800);
                }
            }
        } else if (clickedPiece && clickedPiece.color === game.currentTurn) {
            selectedSquare = [row, col];
            possibleMoves = clickedPiece.getPossibleMoves(game);
            renderBoard();
        } else {
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
        }
    } else if (clickedPiece && clickedPiece.color === game.currentTurn) {
        selectedSquare = [row, col];
        possibleMoves = clickedPiece.getPossibleMoves(game);
        renderBoard();
    }
}

function makeAIMove() {
    aiThinking = true;
    document.getElementById('currentTurn').textContent = '🤖 ИИ думает...';
    
    setTimeout(() => {
        const result = aiPlayer.makeAIMove(game);
        
        if (result.success) {
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
            updateGameInfo();
            updateMoveHistory();
            updateCapturedPieces();
            checkGameOver();
        }
        
        aiThinking = false;
    }, 500);
}

function updateGameInfo() {
    const turnText = game.currentTurn === 'white' ? 'Ход белых ♙' : 'Ход черных ♟';
    document.getElementById('currentTurn').textContent = turnText;
    
    const whiteScore = game.capturedPieces.white.length;
    const blackScore = game.capturedPieces.black.length;
    document.getElementById('score').textContent = `${whiteScore}:${blackScore}`;
}

function updateMoveHistory() {
    const moveList = document.getElementById('moveList');
    moveList.innerHTML = '';
    
    game.moveHistory.forEach((move, index) => {
        const moveItem = document.createElement('div');
        moveItem.className = 'move-item';
        moveItem.textContent = `${index + 1}. ${move.notation}`;
        moveList.appendChild(moveItem);
    });
    
    moveList.scrollTop = moveList.scrollHeight;
}

function updateCapturedPieces() {
    const whiteCaptured = document.getElementById('whiteCaptured');
    const blackCaptured = document.getElementById('blackCaptured');
    
    whiteCaptured.innerHTML = game.capturedPieces.white.map(p => p.getSymbol()).join(' ');
    blackCaptured.innerHTML = game.capturedPieces.black.map(p => p.getSymbol()).join(' ');
}

function checkGameOver() {
    if (game.isCheckmate(game.currentTurn)) {
        const winner = game.currentTurn === 'white' ? 'черные' : 'белые';
        showGameOverModal(`Мат! Победили ${winner}!`, `🏆 ${winner.toUpperCase()} ПОБЕДИЛИ!`);
        return true;
    } else if (game.isCheck(game.currentTurn)) {
        showNotification('Шах!');
    }
    return false;
}

function showGameOverModal(message, title) {
    const modal = document.getElementById('gameOverModal');
    document.getElementById('gameOverTitle').textContent = title;
    document.getElementById('gameOverMessage').textContent = message;
    modal.classList.add('active');
}

function hideGameOverModal() {
    const modal = document.getElementById('gameOverModal');
    modal.classList.remove('active');
}

function showNotification(message) {
    alert(message);
}

function setupEventListeners() {
    document.getElementById('newGameBtn').addEventListener('click', () => {
        game.reset();
        selectedSquare = null;
        possibleMoves = [];
        renderBoard();
        updateGameInfo();
        updateMoveHistory();
        updateCapturedPieces();
        hideGameOverModal();
    });
    
    document.getElementById('undoBtn').addEventListener('click', () => {
        if (game.undoMove()) {
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
            updateGameInfo();
            updateMoveHistory();
            updateCapturedPieces();
        }
    });
    
    document.getElementById('hintBtn').addEventListener('click', () => {
        if (selectedSquare) {
            const piece = game.getPiece(selectedSquare);
            if (piece) {
                possibleMoves = piece.getPossibleMoves(game);
                renderBoard();
            }
        } else {
            alert('Выберите фигуру для подсказки');
        }
    });
    
    document.getElementById('playAgainBtn').addEventListener('click', () => {
        game.reset();
        selectedSquare = null;
        possibleMoves = [];
        renderBoard();
        updateGameInfo();
        updateMoveHistory();
        updateCapturedPieces();
        hideGameOverModal();
    });
    
    document.getElementById('twoPlayerBtn').addEventListener('click', () => {
        gameMode = 'twoPlayer';
        document.getElementById('twoPlayerBtn').classList.add('active');
        document.getElementById('vsAIBtn').classList.remove('active');
        document.getElementById('difficultySelector').style.display = 'none';
        game.reset();
        selectedSquare = null;
        possibleMoves = [];
        renderBoard();
        updateGameInfo();
        updateMoveHistory();
        updateCapturedPieces();
    });
    
    document.getElementById('vsAIBtn').addEventListener('click', () => {
        gameMode = 'vsAI';
        document.getElementById('vsAIBtn').classList.add('active');
        document.getElementById('twoPlayerBtn').classList.remove('active');
        document.getElementById('difficultySelector').style.display = 'block';
        game.reset();
        selectedSquare = null;
        possibleMoves = [];
        renderBoard();
        updateGameInfo();
        updateMoveHistory();
        updateCapturedPieces();
    });
    
    document.querySelectorAll('.btn-difficulty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.btn-difficulty').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const difficulty = e.target.dataset.difficulty;
            aiPlayer = new ChessAI(difficulty);
            alert(`Уровень сложности: ${e.target.textContent}`);
        });
    });
}

document.addEventListener('DOMContentLoaded', initGame);
