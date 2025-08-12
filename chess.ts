enum PieceType {
    PAWN = 'pawn',
    ROOK = 'rook',
    KNIGHT = 'knight',
    BISHOP = 'bishop',
    QUEEN = 'queen',
    KING = 'king'
}

enum Color {
    WHITE = 'white',
    BLACK = 'black'
}

interface Position {
    row: number;
    col: number;
}

interface Piece {
    type: PieceType;
    color: Color;
    hasMoved: boolean;
}

interface Move {
    from: Position;
    to: Position;
    piece: Piece;
    captured?: Piece;
    isCheck: boolean;
    isCheckmate: boolean;
    isStalemate: boolean;
    notation: string;
}

class ChessGame {
    private board: (Piece | null)[][];
    private currentTurn: Color;
    private selectedSquare: Position | null;
    private validMoves: Position[];
    private moveHistory: Move[];
    private capturedPieces: { [key in Color]: Piece[] };
    private isCheck: boolean;
    private isCheckmate: boolean;
    private isStalemate: boolean;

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

    private createBoard(): (Piece | null)[][] {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    private initializeBoard(): void {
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

    private renderBoard(): void {
        const boardElement = document.getElementById('chess-board')!;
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

    private getPieceSymbol(piece: Piece): string {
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

    private setupEventListeners(): void {
        const board = document.getElementById('chess-board')!;
        board.addEventListener('click', (e) => this.handleSquareClick(e));

        document.getElementById('new-game')?.addEventListener('click', () => this.newGame());
        document.getElementById('undo-move')?.addEventListener('click', () => this.undoMove());
        document.getElementById('flip-board')?.addEventListener('click', () => this.flipBoard());
    }

    private handleSquareClick(event: Event): void {
        const target = event.target as HTMLElement;
        const square = target.closest('.square') as HTMLElement;
        
        if (!square) return;

        const row = parseInt(square.dataset.row!);
        const col = parseInt(square.dataset.col!);
        const position = { row, col };

        if (this.selectedSquare) {
            if (this.isValidMove(position)) {
                this.makeMove(this.selectedSquare, position);
            }
            this.clearSelection();
        } else {
            const piece = this.board[row][col];
            if (piece && piece.color === this.currentTurn) {
                this.selectSquare(position);
            }
        }
    }

    private selectSquare(position: Position): void {
        this.selectedSquare = position;
        this.validMoves = this.getValidMoves(position);
        this.highlightSquares();
    }

    private clearSelection(): void {
        this.selectedSquare = null;
        this.validMoves = [];
        this.clearHighlights();
    }

    private highlightSquares(): void {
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
                } else {
                    square.classList.add('valid-move');
                }
            }
        });
    }

    private clearHighlights(): void {
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('selected', 'valid-move', 'valid-capture');
        });
    }

    private getSquareElement(position: Position): HTMLElement | null {
        return document.querySelector(`[data-row="${position.row}"][data-col="${position.col}"]`) as HTMLElement;
    }

    private isValidMove(position: Position): boolean {
        return this.validMoves.some(move => 
            move.row === position.row && move.col === position.col
        );
    }

    private getValidMoves(position: Position): Position[] {
        const piece = this.board[position.row][position.col];
        if (!piece) return [];

        const moves: Position[] = [];
        const directions = this.getPieceDirections(piece.type);

        if (piece.type === PieceType.PAWN) {
            this.getPawnMoves(position, piece, moves);
        } else if (piece.type === PieceType.KNIGHT) {
            this.getKnightMoves(position, piece, moves);
        } else {
            this.getSlidingMoves(position, piece, directions, moves);
        }

        return moves.filter(move => !this.wouldPutKingInCheck(position, move));
    }

    private getPawnMoves(position: Position, piece: Piece, moves: Position[]): void {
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

    private getKnightMoves(position: Position, piece: Piece, moves: Position[]): void {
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

    private getSlidingMoves(position: Position, piece: Piece, directions: Position[], moves: Position[]): void {
        directions.forEach(direction => {
            let currentRow = position.row + direction.row;
            let currentCol = position.col + direction.col;

            while (this.isValidPosition({ row: currentRow, col: currentCol })) {
                const targetPiece = this.board[currentRow][currentCol];
                
                if (!targetPiece) {
                    moves.push({ row: currentRow, col: currentCol });
                } else {
                    if (targetPiece.color !== piece.color) {
                        moves.push({ row: currentRow, col: currentCol });
                    }
                    break;
                }

                if (piece.type === PieceType.KNIGHT) break;
                
                currentRow += direction.row;
                currentCol += direction.col;
            }
        });
    }

    private getPieceDirections(pieceType: PieceType): Position[] {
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

    private isValidPosition(position: Position): boolean {
        return position.row >= 0 && position.row < 8 && position.col >= 0 && position.col < 8;
    }

    private wouldPutKingInCheck(from: Position, to: Position): boolean {
        const tempBoard = this.board.map(row => row.map(piece => piece));
        const capturedPiece = tempBoard[to.row][to.col];
        
        tempBoard[to.row][to.col] = tempBoard[from.row][from.col];
        tempBoard[from.row][from.col] = null;

        const kingPosition = this.findKing(this.currentTurn, tempBoard);
        return this.isSquareUnderAttack(kingPosition, tempBoard);
    }

    private findKing(color: Color, board: (Piece | null)[][]): Position {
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

    private isSquareUnderAttack(position: Position, board: (Piece | null)[][]): boolean {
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

    private makeMove(from: Position, to: Position): void {
        const piece = this.board[from.row][from.col]!;
        const capturedPiece = this.board[to.row][to.col];

        if (capturedPiece) {
            this.capturedPieces[this.currentTurn].push(capturedPiece);
        }

        this.board[to.row][to.col] = { ...piece, hasMoved: true };
        this.board[from.row][from.col] = null;

        const move: Move = {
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

    private getMoveNotation(from: Position, to: Position, piece: Piece, captured?: Piece): string {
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
        } else {
            notation += files[to.col] + ranks[to.row];
        }

        return notation;
    }

    private checkGameState(): void {
        const kingPosition = this.findKing(this.currentTurn, this.board);
        this.isCheck = this.isSquareUnderAttack(kingPosition, this.board);

        if (this.isCheck) {
            this.isCheckmate = this.checkForCheckmate();
            if (this.isCheckmate) {
                this.isStalemate = false;
            }
        } else {
            this.isStalemate = this.checkForStalemate();
        }
    }

    private checkForCheckmate(): boolean {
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

    private checkForStalemate(): boolean {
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

    private updateGameInfo(): void {
        const turnElement = document.getElementById('current-turn')!;
        const statusElement = document.getElementById('game-status')!;

        turnElement.textContent = this.currentTurn === Color.WHITE ? 'White' : 'Black';
        turnElement.className = this.currentTurn;

        if (this.isCheckmate) {
            statusElement.textContent = `Checkmate! ${this.currentTurn === Color.WHITE ? 'Black' : 'White'} wins!`;
            statusElement.className = 'checkmate';
        } else if (this.isStalemate) {
            statusElement.textContent = 'Stalemate! Game is a draw.';
            statusElement.className = 'stalemate';
        } else if (this.isCheck) {
            statusElement.textContent = 'Check!';
            statusElement.className = 'check';
        } else {
            statusElement.textContent = 'Game in progress';
            statusElement.className = '';
        }
    }

    private updateMoveHistory(): void {
        const movesList = document.getElementById('moves-list')!;
        movesList.innerHTML = '';

        this.moveHistory.forEach((move, index) => {
            const moveEntry = document.createElement('div');
            moveEntry.className = 'move-entry';
            moveEntry.textContent = `${Math.floor(index / 2) + 1}. ${move.notation}`;
            movesList.appendChild(moveEntry);
        });
    }

    private updateCapturedPieces(): void {
        const capturedWhite = document.getElementById('captured-white')!;
        const capturedBlack = document.getElementById('captured-black')!;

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

    private newGame(): void {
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

    private undoMove(): void {
        if (this.moveHistory.length === 0) return;

        const lastMove = this.moveHistory.pop()!;
        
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

    private flipBoard(): void {
        const board = document.getElementById('chess-board')!;
        board.style.transform = board.style.transform === 'rotate(180deg)' ? '' : 'rotate(180deg)';
    }
}

new ChessGame();
