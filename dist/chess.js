"use strict";
var PieceType;
(function (PieceType) {
    PieceType["PAWN"] = "pawn";
    PieceType["ROOK"] = "rook";
    PieceType["KNIGHT"] = "knight";
    PieceType["BISHOP"] = "bishop";
    PieceType["QUEEN"] = "queen";
    PieceType["KING"] = "king";
})(PieceType || (PieceType = {}));
var Color;
(function (Color) {
    Color["WHITE"] = "white";
    Color["BLACK"] = "black";
})(Color || (Color = {}));
class ChessGame {
    constructor() {
        this.board = this.createBoard();
        this.currentTurn = Color.WHITE;
        this.selectedSquare = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { [Color.WHITE]: [], [Color.BLACK]: [] };
        this.isCheck = false;
        this.isCheckmate = false;
        this.isStalemate = false;
        this.initializeBoard();
        this.renderBoard();
        this.setupEventListeners();
        this.updateGameInfo();
    }
    createBoard() {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }
    initializeBoard() {
        const pieceOrder = [
            PieceType.ROOK, PieceType.KNIGHT, PieceType.BISHOP, PieceType.QUEEN,
            PieceType.KING, PieceType.BISHOP, PieceType.KNIGHT, PieceType.ROOK
        ];
        for (let col = 0; col < 8; col++) {
            this.board[1][col] = { type: PieceType.PAWN, color: Color.WHITE, hasMoved: false };
            this.board[6][col] = { type: PieceType.PAWN, color: Color.BLACK, hasMoved: false };
            this.board[0][col] = { type: pieceOrder[col], color: Color.WHITE, hasMoved: false };
            this.board[7][col] = { type: pieceOrder[col], color: Color.BLACK, hasMoved: false };
        }
    }
    renderBoard() {
        const boardElement = document.getElementById('chess-board');
        boardElement.innerHTML = '';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'white' : 'black'}`;
                square.dataset.row = row.toString();
                square.dataset.col = col.toString();
                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = `piece ${piece.color}`;
                    pieceElement.textContent = this.getPieceSymbol(piece);
                    square.appendChild(pieceElement);
                }
                boardElement.appendChild(square);
            }
        }
    }
    getPieceSymbol(piece) {
        const symbols = {
            [PieceType.PAWN]: piece.color === Color.WHITE ? '♙' : '♟',
            [PieceType.ROOK]: piece.color === Color.WHITE ? '♖' : '♜',
            [PieceType.KNIGHT]: piece.color === Color.WHITE ? '♘' : '♞',
            [PieceType.BISHOP]: piece.color === Color.WHITE ? '♗' : '♝',
            [PieceType.QUEEN]: piece.color === Color.WHITE ? '♕' : '♛',
            [PieceType.KING]: piece.color === Color.WHITE ? '♔' : '♚'
        };
        return symbols[piece.type];
    }
    setupEventListeners() {
        const board = document.getElementById('chess-board');
        board.addEventListener('click', (e) => this.handleSquareClick(e));
        document.getElementById('new-game')?.addEventListener('click', () => this.newGame());
        document.getElementById('undo-move')?.addEventListener('click', () => this.undoMove());
        document.getElementById('flip-board')?.addEventListener('click', () => this.flipBoard());
    }
    handleSquareClick(event) {
        const target = event.target;
        const square = target.closest('.square');
        if (!square)
            return;
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        const position = { row, col };
        if (this.selectedSquare) {
            if (this.isValidMove(position)) {
                this.makeMove(this.selectedSquare, position);
            }
            this.clearSelection();
        }
        else {
            const piece = this.board[row][col];
            if (piece && piece.color === this.currentTurn) {
                this.selectSquare(position);
            }
        }
    }
    selectSquare(position) {
        this.selectedSquare = position;
        this.validMoves = this.getValidMoves(position);
        this.highlightSquares();
    }
    clearSelection() {
        this.selectedSquare = null;
        this.validMoves = [];
        this.clearHighlights();
    }
    highlightSquares() {
        this.clearHighlights();
        if (this.selectedSquare) {
            const square = this.getSquareElement(this.selectedSquare);
            square?.classList.add('selected');
        }
        this.validMoves.forEach(pos => {
            const square = this.getSquareElement(pos);
            if (square) {
                const piece = this.board[pos.row][pos.col];
                if (piece) {
                    square.classList.add('valid-capture');
                }
                else {
                    square.classList.add('valid-move');
                }
            }
        });
    }
    clearHighlights() {
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('selected', 'valid-move', 'valid-capture');
        });
    }
    getSquareElement(position) {
        return document.querySelector(`[data-row="${position.row}"][data-col="${position.col}"]`);
    }
    isValidMove(position) {
        return this.validMoves.some(move => move.row === position.row && move.col === position.col);
    }
    getValidMoves(position) {
        const piece = this.board[position.row][position.col];
        if (!piece)
            return [];
        const moves = [];
        const directions = this.getPieceDirections(piece.type);
        if (piece.type === PieceType.PAWN) {
            this.getPawnMoves(position, piece, moves);
        }
        else if (piece.type === PieceType.KNIGHT) {
            this.getKnightMoves(position, piece, moves);
        }
        else {
            this.getSlidingMoves(position, piece, directions, moves);
        }
        return moves.filter(move => !this.wouldPutKingInCheck(position, move));
    }
    getPawnMoves(position, piece, moves) {
        const direction = piece.color === Color.WHITE ? -1 : 1;
        const startRow = piece.color === Color.WHITE ? 6 : 1;
        const forward = { row: position.row + direction, col: position.col };
        if (this.isValidPosition(forward) && !this.board[forward.row][forward.col]) {
            moves.push(forward);
            if (position.row === startRow) {
                const doubleForward = { row: position.row + 2 * direction, col: position.col };
                if (!this.board[doubleForward.row][doubleForward.col]) {
                    moves.push(doubleForward);
                }
            }
        }
        const captures = [
            { row: position.row + direction, col: position.col - 1 },
            { row: position.row + direction, col: position.col + 1 }
        ];
        captures.forEach(capture => {
            if (this.isValidPosition(capture)) {
                const targetPiece = this.board[capture.row][capture.col];
                if (targetPiece && targetPiece.color !== piece.color) {
                    moves.push(capture);
                }
            }
        });
    }
    getKnightMoves(position, piece, moves) {
        const knightMoves = [
            { row: -2, col: -1 }, { row: -2, col: 1 }, { row: -1, col: -2 }, { row: -1, col: 2 },
            { row: 1, col: -2 }, { row: 1, col: 2 }, { row: 2, col: -1 }, { row: 2, col: 1 }
        ];
        knightMoves.forEach(offset => {
            const newPos = { row: position.row + offset.row, col: position.col + offset.col };
            if (this.isValidPosition(newPos)) {
                const targetPiece = this.board[newPos.row][newPos.col];
                if (!targetPiece || targetPiece.color !== piece.color) {
                    moves.push(newPos);
                }
            }
        });
    }
    getSlidingMoves(position, piece, directions, moves) {
        directions.forEach(direction => {
            let currentRow = position.row + direction.row;
            let currentCol = position.col + direction.col;
            while (this.isValidPosition({ row: currentRow, col: currentCol })) {
                const targetPiece = this.board[currentRow][currentCol];
                if (!targetPiece) {
                    moves.push({ row: currentRow, col: currentCol });
                }
                else {
                    if (targetPiece.color !== piece.color) {
                        moves.push({ row: currentRow, col: currentCol });
                    }
                    break;
                }
                if (piece.type === PieceType.KNIGHT)
                    break;
                currentRow += direction.row;
                currentCol += direction.col;
            }
        });
    }
    getPieceDirections(pieceType) {
        switch (pieceType) {
            case PieceType.ROOK:
                return [{ row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 }];
            case PieceType.BISHOP:
                return [{ row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }];
            case PieceType.QUEEN:
                return [
                    { row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 },
                    { row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }
                ];
            case PieceType.KING:
                return [
                    { row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 },
                    { row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }
                ];
            default:
                return [];
        }
    }
    isValidPosition(position) {
        return position.row >= 0 && position.row < 8 && position.col >= 0 && position.col < 8;
    }
    wouldPutKingInCheck(from, to) {
        const tempBoard = this.board.map(row => row.map(piece => piece));
        const capturedPiece = tempBoard[to.row][to.col];
        tempBoard[to.row][to.col] = tempBoard[from.row][from.col];
        tempBoard[from.row][from.col] = null;
        const kingPosition = this.findKing(this.currentTurn, tempBoard);
        return this.isSquareUnderAttack(kingPosition, tempBoard);
    }
    findKing(color, board) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.type === PieceType.KING && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return { row: -1, col: -1 };
    }
    isSquareUnderAttack(position, board) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.color !== this.currentTurn) {
                    const moves = this.getValidMoves({ row, col });
                    if (moves.some(move => move.row === position.row && move.col === position.col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    makeMove(from, to) {
        const piece = this.board[from.row][from.col];
        const capturedPiece = this.board[to.row][to.col];
        if (capturedPiece) {
            this.capturedPieces[this.currentTurn].push(capturedPiece);
        }
        this.board[to.row][to.col] = { ...piece, hasMoved: true };
        this.board[from.row][from.col] = null;
        const move = {
            from,
            to,
            piece,
            captured: capturedPiece || undefined,
            isCheck: false,
            isCheckmate: false,
            isStalemate: false,
            notation: this.getMoveNotation(from, to, piece, capturedPiece || undefined)
        };
        this.moveHistory.push(move);
        this.currentTurn = this.currentTurn === Color.WHITE ? Color.BLACK : Color.WHITE;
        this.checkGameState();
        this.renderBoard();
        this.updateGameInfo();
        this.updateMoveHistory();
        this.updateCapturedPieces();
    }
    getMoveNotation(from, to, piece, captured) {
        const files = 'abcdefgh';
        const ranks = '87654321';
        const pieceSymbols = {
            [PieceType.PAWN]: '',
            [PieceType.ROOK]: 'R',
            [PieceType.KNIGHT]: 'N',
            [PieceType.BISHOP]: 'B',
            [PieceType.QUEEN]: 'Q',
            [PieceType.KING]: 'K'
        };
        let notation = pieceSymbols[piece.type];
        if (captured) {
            notation += files[from.col] + 'x' + files[to.col] + ranks[to.row];
        }
        else {
            notation += files[to.col] + ranks[to.row];
        }
        return notation;
    }
    checkGameState() {
        const kingPosition = this.findKing(this.currentTurn, this.board);
        this.isCheck = this.isSquareUnderAttack(kingPosition, this.board);
        if (this.isCheck) {
            this.isCheckmate = this.checkForCheckmate();
            if (this.isCheckmate) {
                this.isStalemate = false;
            }
        }
        else {
            this.isStalemate = this.checkForStalemate();
        }
    }
    checkForCheckmate() {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === this.currentTurn) {
                    const moves = this.getValidMoves({ row, col });
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    checkForStalemate() {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === this.currentTurn) {
                    const moves = this.getValidMoves({ row, col });
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    updateGameInfo() {
        const turnElement = document.getElementById('current-turn');
        const statusElement = document.getElementById('game-status');
        turnElement.textContent = this.currentTurn === Color.WHITE ? 'White' : 'Black';
        turnElement.className = this.currentTurn;
        if (this.isCheckmate) {
            statusElement.textContent = `Checkmate! ${this.currentTurn === Color.WHITE ? 'Black' : 'White'} wins!`;
            statusElement.className = 'checkmate';
        }
        else if (this.isStalemate) {
            statusElement.textContent = 'Stalemate! Game is a draw.';
            statusElement.className = 'stalemate';
        }
        else if (this.isCheck) {
            statusElement.textContent = 'Check!';
            statusElement.className = 'check';
        }
        else {
            statusElement.textContent = 'Game in progress';
            statusElement.className = '';
        }
    }
    updateMoveHistory() {
        const movesList = document.getElementById('moves-list');
        movesList.innerHTML = '';
        this.moveHistory.forEach((move, index) => {
            const moveEntry = document.createElement('div');
            moveEntry.className = 'move-entry';
            moveEntry.textContent = `${Math.floor(index / 2) + 1}. ${move.notation}`;
            movesList.appendChild(moveEntry);
        });
    }
    updateCapturedPieces() {
        const capturedWhite = document.getElementById('captured-white');
        const capturedBlack = document.getElementById('captured-black');
        capturedWhite.innerHTML = '';
        capturedBlack.innerHTML = '';
        this.capturedPieces[Color.WHITE].forEach(piece => {
            const pieceElement = document.createElement('span');
            pieceElement.className = 'captured-piece';
            pieceElement.textContent = this.getPieceSymbol(piece);
            capturedWhite.appendChild(pieceElement);
        });
        this.capturedPieces[Color.BLACK].forEach(piece => {
            const pieceElement = document.createElement('span');
            pieceElement.className = 'captured-piece';
            pieceElement.textContent = this.getPieceSymbol(piece);
            capturedBlack.appendChild(pieceElement);
        });
    }
    newGame() {
        this.board = this.createBoard();
        this.currentTurn = Color.WHITE;
        this.selectedSquare = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { [Color.WHITE]: [], [Color.BLACK]: [] };
        this.isCheck = false;
        this.isCheckmate = false;
        this.isStalemate = false;
        this.initializeBoard();
        this.renderBoard();
        this.updateGameInfo();
        this.updateMoveHistory();
        this.updateCapturedPieces();
    }
    undoMove() {
        if (this.moveHistory.length === 0)
            return;
        const lastMove = this.moveHistory.pop();
        this.board[lastMove.from.row][lastMove.from.col] = lastMove.piece;
        this.board[lastMove.to.row][lastMove.to.col] = lastMove.captured || null;
        if (lastMove.captured) {
            this.capturedPieces[this.currentTurn].pop();
        }
        this.currentTurn = this.currentTurn === Color.WHITE ? Color.BLACK : Color.WHITE;
        this.checkGameState();
        this.renderBoard();
        this.updateGameInfo();
        this.updateMoveHistory();
        this.updateCapturedPieces();
    }
    flipBoard() {
        const board = document.getElementById('chess-board');
        board.style.transform = board.style.transform === 'rotate(180deg)' ? '' : 'rotate(180deg)';
    }
}
new ChessGame();
//# sourceMappingURL=chess.js.map