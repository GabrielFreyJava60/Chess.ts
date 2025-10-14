class ChessAI {
    constructor(difficulty = 'hard') {
        this.difficulty = difficulty;
        this.pieceValues = {
            'pawn': 100,
            'knight': 320,
            'bishop': 330,
            'rook': 500,
            'queen': 900,
            'king': 20000
        };
        this.maxDepth = difficulty === 'easy' ? 2 : (difficulty === 'medium' ? 4 : 6);
        this.transpositionTable = new Map();
        this.killerMoves = Array(10).fill(null).map(() => []);
    }

    getBestMove(board, color) {
        const startTime = Date.now();
        this.transpositionTable.clear();
        
        const allMoves = this.getAllPossibleMoves(board, color);
        if (allMoves.length === 0) return null;

        if (this.difficulty === 'easy') {
            return this.getRandomMove(allMoves);
        }

        let bestMove = null;
        let bestScore = -Infinity;
        const sortedMoves = this.orderMoves(board, allMoves, color, 0);

        for (let move of sortedMoves) {
            const testBoard = board.clone();
            const result = testBoard.movePiece(move.from, move.to);
            
            if (!result.success) continue;
            
            if (testBoard.isCheckmate(color === 'white' ? 'black' : 'white')) {
                console.log(`Найден мат в ${1} ход!`);
                return move;
            }
            
            const score = -this.negamax(testBoard, this.maxDepth - 1, -Infinity, Infinity, color === 'white' ? 'black' : 'white', 1);
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        const elapsed = Date.now() - startTime;
        console.log(`ИИ думал ${elapsed}ms, оценка: ${bestScore}, ходов просмотрено: ${sortedMoves.length}`);
        
        return bestMove || sortedMoves[0];
    }

    negamax(board, depth, alpha, beta, color, ply) {
        const alphaOrig = alpha;
        
        const ttEntry = this.transpositionTable.get(this.getBoardHash(board));
        if (ttEntry && ttEntry.depth >= depth) {
            if (ttEntry.flag === 'exact') return ttEntry.score;
            if (ttEntry.flag === 'lowerbound') alpha = Math.max(alpha, ttEntry.score);
            if (ttEntry.flag === 'upperbound') beta = Math.min(beta, ttEntry.score);
            if (alpha >= beta) return ttEntry.score;
        }
        
        if (depth === 0) {
            return this.quiescence(board, alpha, beta, color, 0);
        }

        if (board.isCheckmate(color)) {
            return -100000 + ply;
        }

        const moves = this.getAllPossibleMoves(board, color);
        if (moves.length === 0) return 0;

        const orderedMoves = this.orderMoves(board, moves, color, ply);
        let bestScore = -Infinity;

        for (let move of orderedMoves) {
            const testBoard = board.clone();
            const result = testBoard.movePiece(move.from, move.to);
            if (!result.success) continue;
            
            const score = -this.negamax(testBoard, depth - 1, -beta, -alpha, 
                                       color === 'white' ? 'black' : 'white', ply + 1);
            
            bestScore = Math.max(bestScore, score);
            alpha = Math.max(alpha, score);
            
            if (alpha >= beta) {
                if (!result.captured) {
                    this.killerMoves[ply].push(move);
                    if (this.killerMoves[ply].length > 2) {
                        this.killerMoves[ply].shift();
                    }
                }
                break;
            }
        }

        const ttFlag = bestScore <= alphaOrig ? 'upperbound' : 
                      (bestScore >= beta ? 'lowerbound' : 'exact');
        this.transpositionTable.set(this.getBoardHash(board), {
            score: bestScore,
            depth: depth,
            flag: ttFlag
        });

        return bestScore;
    }

    quiescence(board, alpha, beta, color, depth) {
        if (depth > 10) {
            return this.evaluatePosition(board, color);
        }

        const standPat = this.evaluatePosition(board, color);
        if (standPat >= beta) return beta;
        if (alpha < standPat) alpha = standPat;

        const captures = this.getAllPossibleMoves(board, color).filter(move => {
            const targetPiece = board.getPiece(move.to);
            return targetPiece !== null;
        });

        const orderedCaptures = this.orderMoves(board, captures, color, 0);

        for (let move of orderedCaptures) {
            const testBoard = board.clone();
            const result = testBoard.movePiece(move.from, move.to);
            if (!result.success) continue;
            
            const score = -this.quiescence(testBoard, -beta, -alpha, 
                                          color === 'white' ? 'black' : 'white', depth + 1);
            
            if (score >= beta) return beta;
            if (score > alpha) alpha = score;
        }

        return alpha;
    }

    orderMoves(board, moves, color, ply) {
        return moves.sort((a, b) => {
            let scoreA = 0;
            let scoreB = 0;
            
            const targetA = board.getPiece(a.to);
            const targetB = board.getPiece(b.to);
            
            if (targetA) {
                const attackerValue = this.pieceValues[a.piece.type];
                const victimValue = this.pieceValues[targetA.type];
                scoreA += (victimValue - attackerValue / 10) * 1000;
            }
            
            if (targetB) {
                const attackerValue = this.pieceValues[b.piece.type];
                const victimValue = this.pieceValues[targetB.type];
                scoreB += (victimValue - attackerValue / 10) * 1000;
            }
            
            if (this.killerMoves[ply]) {
                if (this.killerMoves[ply].some(km => km && this.movesEqual(km, a))) scoreA += 500;
                if (this.killerMoves[ply].some(km => km && this.movesEqual(km, b))) scoreB += 500;
            }
            
            scoreA += this.getPositionBonus(a.piece, a.to);
            scoreB += this.getPositionBonus(b.piece, b.to);
            
            return scoreB - scoreA;
        });
    }

    movesEqual(move1, move2) {
        return move1.from[0] === move2.from[0] && move1.from[1] === move2.from[1] &&
               move1.to[0] === move2.to[0] && move1.to[1] === move2.to[1];
    }

    getBoardHash(board) {
        let hash = '';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board.getPiece([row, col]);
                if (piece) {
                    hash += piece.type[0] + piece.color[0] + row + col;
                } else {
                    hash += '00';
                }
            }
        }
        return hash + board.currentTurn;
    }

    getAllPossibleMoves(board, color) {
        const moves = [];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board.getPiece([row, col]);
                if (piece && piece.color === color) {
                    const pieceMoves = piece.getPossibleMoves(board);
                    for (let move of pieceMoves) {
                        moves.push({
                            from: [row, col],
                            to: move,
                            piece: piece
                        });
                    }
                }
            }
        }
        
        return moves;
    }

    getRandomMove(moves) {
        return moves[Math.floor(Math.random() * moves.length)];
    }

    evaluatePosition(board, color) {
        let score = 0;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board.getPiece([row, col]);
                if (piece) {
                    const pieceValue = this.pieceValues[piece.type];
                    const positionBonus = this.getPositionBonus(piece, [row, col]);
                    
                    if (piece.color === color) {
                        score += pieceValue + positionBonus;
                    } else {
                        score -= pieceValue + positionBonus;
                    }
                }
            }
        }
        
        const mobility = this.getAllPossibleMoves(board, color).length;
        const opponentMobility = this.getAllPossibleMoves(board, color === 'white' ? 'black' : 'white').length;
        score += (mobility - opponentMobility) * 10;
        
        if (board.isCheck(color === 'white' ? 'black' : 'white')) {
            score += 50;
        }
        
        if (board.isCheck(color)) {
            score -= 50;
        }
        
        score += this.evaluatePawnStructure(board, color);
        score += this.evaluateKingSafety(board, color);
        score += this.evaluateCenterControl(board, color);
        
        return score;
    }

    evaluatePawnStructure(board, color) {
        let score = 0;
        const pawnPositions = [];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board.getPiece([row, col]);
                if (piece && piece.type === 'pawn' && piece.color === color) {
                    pawnPositions.push([row, col]);
                }
            }
        }
        
        for (let [row, col] of pawnPositions) {
            const hasSupport = pawnPositions.some(([r, c]) => 
                r === row + 1 && Math.abs(c - col) === 1
            );
            if (hasSupport) score += 10;
            
            const isDoubled = pawnPositions.some(([r, c]) => 
                c === col && r !== row
            );
            if (isDoubled) score -= 15;
            
            const isIsolated = !pawnPositions.some(([r, c]) => 
                Math.abs(c - col) === 1
            );
            if (isIsolated) score -= 20;
        }
        
        return score;
    }

    evaluateKingSafety(board, color) {
        let score = 0;
        let kingPos = null;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board.getPiece([row, col]);
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingPos = [row, col];
                    break;
                }
            }
            if (kingPos) break;
        }
        
        if (!kingPos) return 0;
        
        const [kRow, kCol] = kingPos;
        const directions = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
        let shieldPawns = 0;
        
        for (let [dr, dc] of directions) {
            const checkPos = [kRow + dr, kCol + dc];
            if (board.isValidPosition(checkPos)) {
                const piece = board.getPiece(checkPos);
                if (piece && piece.type === 'pawn' && piece.color === color) {
                    shieldPawns++;
                }
            }
        }
        
        score += shieldPawns * 15;
        
        if (!board.getPiece([kRow, kCol]).hasMoved) {
            score += 30;
        }
        
        return score;
    }

    evaluateCenterControl(board, color) {
        let score = 0;
        const centerSquares = [[3,3], [3,4], [4,3], [4,4]];
        const extendedCenter = [[2,2],[2,3],[2,4],[2,5],[3,2],[3,5],[4,2],[4,5],[5,2],[5,3],[5,4],[5,5]];
        
        for (let pos of centerSquares) {
            const piece = board.getPiece(pos);
            if (piece && piece.color === color) {
                score += 30;
            }
            
            const moves = this.getAllPossibleMoves(board, color);
            const isControlled = moves.some(m => m.to[0] === pos[0] && m.to[1] === pos[1]);
            if (isControlled) score += 10;
        }
        
        for (let pos of extendedCenter) {
            const piece = board.getPiece(pos);
            if (piece && piece.color === color) {
                score += 10;
            }
        }
        
        return score;
    }

    getPositionBonus(piece, position) {
        const [row, col] = position;
        const adjustedRow = piece.color === 'white' ? row : 7 - row;
        
        const pawnTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [50, 50, 50, 50, 50, 50, 50, 50],
            [10, 10, 20, 30, 30, 20, 10, 10],
            [5,  5, 10, 25, 25, 10,  5,  5],
            [0,  0,  0, 20, 20,  0,  0,  0],
            [5, -5,-10,  0,  0,-10, -5,  5],
            [5, 10, 10,-20,-20, 10, 10,  5],
            [0,  0,  0,  0,  0,  0,  0,  0]
        ];
        
        const knightTable = [
            [-50,-40,-30,-30,-30,-30,-40,-50],
            [-40,-20,  0,  0,  0,  0,-20,-40],
            [-30,  0, 10, 15, 15, 10,  0,-30],
            [-30,  5, 15, 20, 20, 15,  5,-30],
            [-30,  0, 15, 20, 20, 15,  0,-30],
            [-30,  5, 10, 15, 15, 10,  5,-30],
            [-40,-20,  0,  5,  5,  0,-20,-40],
            [-50,-40,-30,-30,-30,-30,-40,-50]
        ];
        
        const bishopTable = [
            [-20,-10,-10,-10,-10,-10,-10,-20],
            [-10,  0,  0,  0,  0,  0,  0,-10],
            [-10,  0,  5, 10, 10,  5,  0,-10],
            [-10,  5,  5, 10, 10,  5,  5,-10],
            [-10,  0, 10, 10, 10, 10,  0,-10],
            [-10, 10, 10, 10, 10, 10, 10,-10],
            [-10,  5,  0,  0,  0,  0,  5,-10],
            [-20,-10,-10,-10,-10,-10,-10,-20]
        ];
        
        const rookTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [5, 10, 10, 10, 10, 10, 10,  5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [0,  0,  0,  5,  5,  0,  0,  0]
        ];
        
        const queenTable = [
            [-20,-10,-10, -5, -5,-10,-10,-20],
            [-10,  0,  0,  0,  0,  0,  0,-10],
            [-10,  0,  5,  5,  5,  5,  0,-10],
            [-5,  0,  5,  5,  5,  5,  0, -5],
            [0,  0,  5,  5,  5,  5,  0, -5],
            [-10,  5,  5,  5,  5,  5,  0,-10],
            [-10,  0,  5,  0,  0,  0,  0,-10],
            [-20,-10,-10, -5, -5,-10,-10,-20]
        ];
        
        const kingMiddleGameTable = [
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-20,-30,-30,-40,-40,-30,-30,-20],
            [-10,-20,-20,-20,-20,-20,-20,-10],
            [20, 20,  0,  0,  0,  0, 20, 20],
            [20, 30, 10,  0,  0, 10, 30, 20]
        ];
        
        const tables = {
            'pawn': pawnTable,
            'knight': knightTable,
            'bishop': bishopTable,
            'rook': rookTable,
            'queen': queenTable,
            'king': kingMiddleGameTable
        };
        
        const table = tables[piece.type];
        if (!table) return 0;
        
        return table[adjustedRow][col] || 0;
    }

    makeAIMove(board) {
        const aiColor = board.currentTurn;
        console.log(`ИИ играет за ${aiColor}, глубина поиска: ${this.maxDepth}`);
        
        const bestMove = this.getBestMove(board, aiColor);
        
        if (bestMove) {
            return board.movePiece(bestMove.from, bestMove.to);
        }
        
        return { success: false, message: 'Нет доступных ходов' };
    }
}
