declare enum PieceType {
    PAWN = "pawn",
    ROOK = "rook",
    KNIGHT = "knight",
    BISHOP = "bishop",
    QUEEN = "queen",
    KING = "king"
}
declare enum Color {
    WHITE = "white",
    BLACK = "black"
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
declare class ChessGame {
    private board;
    private currentTurn;
    private selectedSquare;
    private validMoves;
    private moveHistory;
    private capturedPieces;
    private isCheck;
    private isCheckmate;
    private isStalemate;
    constructor();
    private createBoard;
    private initializeBoard;
    private renderBoard;
    private getPieceSymbol;
    private setupEventListeners;
    private handleSquareClick;
    private selectSquare;
    private clearSelection;
    private highlightSquares;
    private clearHighlights;
    private getSquareElement;
    private isValidMove;
    private getValidMoves;
    private getPawnMoves;
    private getKnightMoves;
    private getSlidingMoves;
    private getPieceDirections;
    private isValidPosition;
    private wouldPutKingInCheck;
    private findKing;
    private isSquareUnderAttack;
    private makeMove;
    private getMoveNotation;
    private checkGameState;
    private checkForCheckmate;
    private checkForStalemate;
    private updateGameInfo;
    private updateMoveHistory;
    private updateCapturedPieces;
    private newGame;
    private undoMove;
    private flipBoard;
}
