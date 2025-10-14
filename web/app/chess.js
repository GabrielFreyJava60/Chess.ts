class ChessPiece {
    constructor(type, color, position) {
        this.type = type;
        this.color = color;
        this.position = position;
        this.hasMoved = false;
    }

    getSymbol() {
        const symbols = {
            'king': { 'white': '♔', 'black': '♚' },
            'queen': { 'white': '♕', 'black': '♛' },
            'rook': { 'white': '♖', 'black': '♜' },
            'bishop': { 'white': '♗', 'black': '♝' },
            'knight': { 'white': '♘', 'black': '♞' },
            'pawn': { 'white': '♙', 'black': '♟' }
        };
        return symbols[this.type][this.color];
    }

    getPossibleMoves(board) {
        switch(this.type) {
            case 'pawn': return this.getPawnMoves(board);
            case 'rook': return this.getRookMoves(board);
            case 'knight': return this.getKnightMoves(board);
            case 'bishop': return this.getBishopMoves(board);
            case 'queen': return this.getQueenMoves(board);
            case 'king': return this.getKingMoves(board);
            default: return [];
        }
    }

    getPawnMoves(board) {
        const moves = [];
        const [row, col] = this.position;
        const direction = this.color === 'white' ? -1 : 1;
        
        const forwardOne = [row + direction, col];
        if (board.isValidPosition(forwardOne) && !board.getPiece(forwardOne)) {
            moves.push(forwardOne);
            
            if (!this.hasMoved) {
                const forwardTwo = [row + 2 * direction, col];
                if (board.isValidPosition(forwardTwo) && !board.getPiece(forwardTwo)) {
                    moves.push(forwardTwo);
                }
            }
        }
        
        for (let dc of [-1, 1]) {
            const capturePos = [row + direction, col + dc];
            if (board.isValidPosition(capturePos)) {
                const targetPiece = board.getPiece(capturePos);
                if (targetPiece && targetPiece.color !== this.color) {
                    moves.push(capturePos);
                }
            }
        }
        
        return moves;
    }

    getRookMoves(board) {
        return this.getLinearMoves(board, [[0,1], [0,-1], [1,0], [-1,0]]);
    }

    getKnightMoves(board) {
        const moves = [];
        const knightMoves = [
            [-2,-1], [-2,1], [-1,-2], [-1,2],
            [1,-2], [1,2], [2,-1], [2,1]
        ];
        
        for (let [dr, dc] of knightMoves) {
            const newPos = [this.position[0] + dr, this.position[1] + dc];
            if (board.isValidPosition(newPos)) {
                const targetPiece = board.getPiece(newPos);
                if (!targetPiece || targetPiece.color !== this.color) {
                    moves.push(newPos);
                }
            }
        }
        
        return moves;
    }

    getBishopMoves(board) {
        return this.getLinearMoves(board, [[1,1], [1,-1], [-1,1], [-1,-1]]);
    }

    getQueenMoves(board) {
        return this.getLinearMoves(board, [
            [0,1], [0,-1], [1,0], [-1,0],
            [1,1], [1,-1], [-1,1], [-1,-1]
        ]);
    }

    getKingMoves(board) {
        const moves = [];
        const directions = [
            [0,1], [0,-1], [1,0], [-1,0],
            [1,1], [1,-1], [-1,1], [-1,-1]
        ];
        
        for (let [dr, dc] of directions) {
            const newPos = [this.position[0] + dr, this.position[1] + dc];
            if (board.isValidPosition(newPos)) {
                const targetPiece = board.getPiece(newPos);
                if (!targetPiece || targetPiece.color !== this.color) {
                    moves.push(newPos);
                }
            }
        }
        
        return moves;
    }

    getLinearMoves(board, directions) {
        const moves = [];
        
        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newPos = [this.position[0] + dr * i, this.position[1] + dc * i];
                if (!board.isValidPosition(newPos)) break;
                
                const targetPiece = board.getPiece(newPos);
                if (!targetPiece) {
                    moves.push(newPos);
                } else {
                    if (targetPiece.color !== this.color) {
                        moves.push(newPos);
                    }
                    break;
                }
            }
        }
        
        return moves;
    }
}

class ChessBoard {
    constructor() {
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        this.currentTurn = 'white';
        this.moveHistory = [];
        this.capturedPieces = { 'white': [], 'black': [] };
        this.selectedPiece = null;
        this.setupBoard();
    }

    setupBoard() {
        for (let col = 0; col < 8; col++) {
            this.board[1][col] = new ChessPiece('pawn', 'black', [1, col]);
            this.board[6][col] = new ChessPiece('pawn', 'white', [6, col]);
        }
        
        const pieceOrder = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        for (let col = 0; col < 8; col++) {
            this.board[0][col] = new ChessPiece(pieceOrder[col], 'black', [0, col]);
            this.board[7][col] = new ChessPiece(pieceOrder[col], 'white', [7, col]);
        }
    }

    isValidPosition([row, col]) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    getPiece([row, col]) {
        if (!this.isValidPosition([row, col])) return null;
        return this.board[row][col];
    }

    movePiece(fromPos, toPos) {
        const piece = this.getPiece(fromPos);
        if (!piece) return { success: false, message: 'Нет фигуры' };
        
        if (piece.color !== this.currentTurn) {
            return { success: false, message: `Сейчас ход ${this.currentTurn === 'white' ? 'белых' : 'черных'}` };
        }
        
        const possibleMoves = piece.getPossibleMoves(this);
        const isValidMove = possibleMoves.some(([r, c]) => r === toPos[0] && c === toPos[1]);
        
        if (!isValidMove) {
            return { success: false, message: 'Недопустимый ход' };
        }
        
        const capturedPiece = this.getPiece(toPos);
        if (capturedPiece) {
            this.capturedPieces[this.currentTurn].push(capturedPiece);
        }
        
        this.board[toPos[0]][toPos[1]] = piece;
        this.board[fromPos[0]][fromPos[1]] = null;
        piece.position = toPos;
        piece.hasMoved = true;
        
        this.moveHistory.push({
            from: fromPos,
            to: toPos,
            piece: piece,
            captured: capturedPiece,
            notation: this.getMoveNotation(fromPos, toPos, piece, capturedPiece)
        });
        
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
        
        return { success: true, message: 'Ход выполнен', captured: capturedPiece };
    }

    getMoveNotation(from, to, piece, captured) {
        const files = 'abcdefgh';
        const fromNotation = files[from[1]] + (8 - from[0]);
        const toNotation = files[to[1]] + (8 - to[0]);
        const captureSymbol = captured ? 'x' : '-';
        return `${piece.getSymbol()}${fromNotation}${captureSymbol}${toNotation}`;
    }

    undoMove() {
        if (this.moveHistory.length === 0) return false;
        
        const lastMove = this.moveHistory.pop();
        const piece = this.getPiece(lastMove.to);
        
        this.board[lastMove.from[0]][lastMove.from[1]] = piece;
        this.board[lastMove.to[0]][lastMove.to[1]] = lastMove.captured;
        piece.position = lastMove.from;
        
        if (this.moveHistory.length === 0) {
            piece.hasMoved = false;
        }
        
        if (lastMove.captured) {
            const opponentColor = this.currentTurn;
            this.capturedPieces[opponentColor].pop();
        }
        
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
        
        return true;
    }

    isCheck(color) {
        let kingPos = null;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingPos = [row, col];
                    break;
                }
            }
            if (kingPos) break;
        }
        
        if (!kingPos) return false;
        
        const opponentColor = color === 'white' ? 'black' : 'white';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    const moves = piece.getPossibleMoves(this);
                    if (moves.some(([r, c]) => r === kingPos[0] && c === kingPos[1])) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }

    isCheckmate(color) {
        if (!this.isCheck(color)) return false;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = piece.getPossibleMoves(this);
                    for (let move of moves) {
                        const testBoard = this.clone();
                        testBoard.movePiece([row, col], move);
                        if (!testBoard.isCheck(color)) {
                            return false;
                        }
                    }
                }
            }
        }
        
        return true;
    }

    clone() {
        const newBoard = new ChessBoard();
        newBoard.board = this.board.map(row => 
            row.map(piece => {
                if (!piece) return null;
                const newPiece = new ChessPiece(piece.type, piece.color, [...piece.position]);
                newPiece.hasMoved = piece.hasMoved;
                return newPiece;
            })
        );
        newBoard.currentTurn = this.currentTurn;
        newBoard.moveHistory = [...this.moveHistory];
        newBoard.capturedPieces = {
            'white': [...this.capturedPieces.white],
            'black': [...this.capturedPieces.black]
        };
        return newBoard;
    }

    reset() {
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        this.currentTurn = 'white';
        this.moveHistory = [];
        this.capturedPieces = { 'white': [], 'black': [] };
        this.selectedPiece = null;
        this.setupBoard();
    }
}

