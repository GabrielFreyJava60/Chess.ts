let scene, camera, renderer, controls;
let boardGroup, piecesGroup;
let game = new ChessBoard();
let ai = new ChessAI('hard');
let selectedPiece = null;
let gameMode = 'twoPlayer';
let aiThinking = false;

const BOARD_SIZE = 8;
const SQUARE_SIZE = 1;
const pieceModels = {};

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    scene.fog = new THREE.Fog(0x1a1a2e, 10, 50);
    
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 12, 12);
    camera.lookAt(0, 0, 0);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    addLights();
    createBoard();
    createPieces();
    
    setupMouseControls();
    setupUI();
    
    animate();
    
    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
    }, 1000);
}

function addLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -15;
    directionalLight.shadow.camera.right = 15;
    directionalLight.shadow.camera.top = 15;
    directionalLight.shadow.camera.bottom = -15;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    const spotLight = new THREE.SpotLight(0xffffff, 0.5);
    spotLight.position.set(0, 25, 0);
    spotLight.castShadow = true;
    scene.add(spotLight);
}

function createBoard() {
    boardGroup = new THREE.Group();
    
    const boardBase = new THREE.Mesh(
        new THREE.BoxGeometry(BOARD_SIZE * SQUARE_SIZE + 1, 0.5, BOARD_SIZE * SQUARE_SIZE + 1),
        new THREE.MeshStandardMaterial({ 
            color: 0x8B4513,
            metalness: 0.3,
            roughness: 0.7
        })
    );
    boardBase.position.y = -0.25;
    boardBase.receiveShadow = true;
    boardGroup.add(boardBase);
    
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const isLight = (row + col) % 2 === 0;
            const squareColor = isLight ? 0xf5f5dc : 0x769656;
            
            const square = new THREE.Mesh(
                new THREE.BoxGeometry(SQUARE_SIZE * 0.95, 0.1, SQUARE_SIZE * 0.95),
                new THREE.MeshStandardMaterial({
                    color: squareColor,
                    metalness: 0.2,
                    roughness: 0.8
                })
            );
            
            const x = (col - BOARD_SIZE / 2 + 0.5) * SQUARE_SIZE;
            const z = (row - BOARD_SIZE / 2 + 0.5) * SQUARE_SIZE;
            square.position.set(x, 0.05, z);
            square.receiveShadow = true;
            square.userData = { row, col, type: 'square' };
            
            boardGroup.add(square);
        }
    }
    
    scene.add(boardGroup);
}

function createPiece3D(type, color, position) {
    const pieceColor = color === 'white' ? 0xffffff : 0x1a1a1a;
    const emissiveColor = color === 'white' ? 0x666666 : 0x000000;
    
    let geometry;
    const group = new THREE.Group();
    
    switch(type) {
        case 'pawn':
            geometry = new THREE.CylinderGeometry(0.15, 0.25, 0.6, 16);
            const pawnTop = new THREE.SphereGeometry(0.2, 16, 16);
            const pawnMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.4,
                roughness: 0.6,
                emissive: emissiveColor,
                emissiveIntensity: 0.1
            }));
            const pawnTopMesh = new THREE.Mesh(pawnTop, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.4,
                roughness: 0.6
            }));
            pawnTopMesh.position.y = 0.4;
            group.add(pawnMesh);
            group.add(pawnTopMesh);
            break;
            
        case 'rook':
            geometry = new THREE.CylinderGeometry(0.25, 0.3, 0.8, 16);
            const rookMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.5,
                roughness: 0.5,
                emissive: emissiveColor,
                emissiveIntensity: 0.1
            }));
            group.add(rookMesh);
            break;
            
        case 'knight':
            geometry = new THREE.ConeGeometry(0.25, 0.9, 16);
            const knightMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.4,
                roughness: 0.6,
                emissive: emissiveColor,
                emissiveIntensity: 0.1
            }));
            group.add(knightMesh);
            break;
            
        case 'bishop':
            geometry = new THREE.ConeGeometry(0.2, 1.0, 16);
            const bishopMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.5,
                roughness: 0.5,
                emissive: emissiveColor,
                emissiveIntensity: 0.1
            }));
            group.add(bishopMesh);
            break;
            
        case 'queen':
            geometry = new THREE.ConeGeometry(0.3, 1.2, 16);
            const queenMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.6,
                roughness: 0.4,
                emissive: emissiveColor,
                emissiveIntensity: 0.2
            }));
            group.add(queenMesh);
            break;
            
        case 'king':
            geometry = new THREE.CylinderGeometry(0.25, 0.35, 1.3, 16);
            const kingMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
                color: pieceColor,
                metalness: 0.7,
                roughness: 0.3,
                emissive: emissiveColor,
                emissiveIntensity: 0.2
            }));
            const crown = new THREE.SphereGeometry(0.15, 16, 16);
            const crownMesh = new THREE.Mesh(crown, new THREE.MeshStandardMaterial({
                color: 0xFFD700,
                metalness: 0.9,
                roughness: 0.1,
                emissive: 0xFFD700,
                emissiveIntensity: 0.3
            }));
            crownMesh.position.y = 0.8;
            group.add(kingMesh);
            group.add(crownMesh);
            break;
    }
    
    group.castShadow = true;
    group.receiveShadow = true;
    group.children.forEach(child => {
        child.castShadow = true;
        child.receiveShadow = true;
    });
    
    const [row, col] = position;
    const x = (col - BOARD_SIZE / 2 + 0.5) * SQUARE_SIZE;
    const z = (row - BOARD_SIZE / 2 + 0.5) * SQUARE_SIZE;
    group.position.set(x, 0.5, z);
    
    group.userData = { row, col, type: 'piece', pieceType: type, color: color };
    
    return group;
}

function createPieces() {
    if (piecesGroup) {
        scene.remove(piecesGroup);
    }
    
    piecesGroup = new THREE.Group();
    
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = game.getPiece([row, col]);
            if (piece) {
                const piece3D = createPiece3D(piece.type, piece.color, [row, col]);
                piecesGroup.add(piece3D);
            }
        }
    }
    
    scene.add(piecesGroup);
}

function setupMouseControls() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    renderer.domElement.addEventListener('click', (event) => {
        if (aiThinking) return;
        
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects([...boardGroup.children, ...piecesGroup.children], true);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            let userData = object.userData;
            
            while (!userData.row && object.parent) {
                userData = object.parent.userData;
            }
            
            if (userData.row !== undefined) {
                handleSquareClick3D(userData.row, userData.col);
            }
        }
    });
    
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    
    renderer.domElement.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });
    
    renderer.domElement.addEventListener('mousemove', (e) => {
        if (isDragging && e.buttons === 2) {
            const deltaX = e.clientX - previousMousePosition.x;
            const deltaY = e.clientY - previousMousePosition.y;
            
            boardGroup.rotation.y += deltaX * 0.01;
            piecesGroup.rotation.y += deltaX * 0.01;
            
            previousMousePosition = { x: e.clientX, y: e.clientY };
        }
    });
    
    renderer.domElement.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    renderer.domElement.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
}

function handleSquareClick3D(row, col) {
    if (gameMode === 'vsAI' && game.currentTurn === 'black') return;
    
    const clickedPiece = game.getPiece([row, col]);
    
    if (selectedPiece) {
        const piece = game.getPiece(selectedPiece);
        if (piece) {
            const possibleMoves = piece.getPossibleMoves(game);
            const isValidMove = possibleMoves.some(([r, c]) => r === row && c === col);
            
            if (isValidMove) {
                const result = game.movePiece(selectedPiece, [row, col]);
                if (result.success) {
                    selectedPiece = null;
                    createPieces();
                    updateUI();
                    
                    if (gameMode === 'vsAI' && game.currentTurn === 'black') {
                        setTimeout(makeAIMove3D, 1000);
                    }
                }
            } else if (clickedPiece && clickedPiece.color === game.currentTurn) {
                selectedPiece = [row, col];
                highlightPossibleMoves([row, col]);
            } else {
                selectedPiece = null;
                clearHighlights();
            }
        }
    } else if (clickedPiece && clickedPiece.color === game.currentTurn) {
        selectedPiece = [row, col];
        highlightPossibleMoves([row, col]);
    }
}

function highlightPossibleMoves(position) {
    clearHighlights();
    
    const piece = game.getPiece(position);
    if (!piece) return;
    
    const moves = piece.getPossibleMoves(game);
    
    for (let [row, col] of moves) {
        const indicator = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 0.2, 16),
            new THREE.MeshStandardMaterial({
                color: 0x00ff00,
                transparent: true,
                opacity: 0.6,
                emissive: 0x00ff00,
                emissiveIntensity: 0.5
            })
        );
        
        const x = (col - BOARD_SIZE / 2 + 0.5) * SQUARE_SIZE;
        const z = (row - BOARD_SIZE / 2 + 0.5) * SQUARE_SIZE;
        indicator.position.set(x, 0.2, z);
        indicator.userData = { type: 'highlight' };
        
        boardGroup.add(indicator);
    }
}

function clearHighlights() {
    const highlights = boardGroup.children.filter(child => child.userData.type === 'highlight');
    highlights.forEach(h => boardGroup.remove(h));
}

function makeAIMove3D() {
    aiThinking = true;
    document.getElementById('turnInfo').textContent = '🤖 ИИ думает...';
    
    setTimeout(() => {
        const result = ai.makeAIMove(game);
        
        if (result.success) {
            selectedPiece = null;
            clearHighlights();
            createPieces();
            updateUI();
        }
        
        aiThinking = false;
    }, 800);
}

function updateUI() {
    const turnText = game.currentTurn === 'white' ? '♙ Ход белых' : '♟ Ход черных';
    document.getElementById('turnInfo').textContent = turnText;
    
    const whiteScore = game.capturedPieces.white.length;
    const blackScore = game.capturedPieces.black.length;
    document.getElementById('scoreInfo').textContent = `${whiteScore}:${blackScore}`;
    
    if (game.isCheckmate(game.currentTurn)) {
        const winner = game.currentTurn === 'white' ? 'ЧЕРНЫЕ' : 'БЕЛЫЕ';
        setTimeout(() => {
            alert(`🏆 МАТ! ПОБЕДИЛИ ${winner}! 🏆`);
        }, 500);
    } else if (game.isCheck(game.currentTurn)) {
        setTimeout(() => {
            alert('⚠️ ШАХ!');
        }, 200);
    }
}

function setupUI() {
    document.getElementById('newGame3D').addEventListener('click', () => {
        game.reset();
        selectedPiece = null;
        clearHighlights();
        createPieces();
        updateUI();
    });
    
    document.getElementById('undo3D').addEventListener('click', () => {
        if (game.undoMove()) {
            selectedPiece = null;
            clearHighlights();
            createPieces();
            updateUI();
        }
    });
    
    document.getElementById('rotate3D').addEventListener('click', () => {
        const currentRotation = boardGroup.rotation.y;
        const targetRotation = currentRotation + Math.PI;
        
        const duration = 1000;
        const startTime = Date.now();
        
        function rotateAnimation() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            
            boardGroup.rotation.y = currentRotation + (Math.PI * eased);
            piecesGroup.rotation.y = currentRotation + (Math.PI * eased);
            
            if (progress < 1) {
                requestAnimationFrame(rotateAnimation);
            }
        }
        
        rotateAnimation();
    });
    
    document.getElementById('mode2Player').addEventListener('click', () => {
        gameMode = 'twoPlayer';
        document.getElementById('mode2Player').classList.add('active');
        document.getElementById('modeVsAI').classList.remove('active');
        document.getElementById('aiDifficulty').style.display = 'none';
    });
    
    document.getElementById('modeVsAI').addEventListener('click', () => {
        gameMode = 'vsAI';
        document.getElementById('modeVsAI').classList.add('active');
        document.getElementById('mode2Player').classList.remove('active');
        document.getElementById('aiDifficulty').style.display = 'block';
    });
    
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const difficulty = e.target.dataset.difficulty;
            ai = new ChessAI(difficulty);
            alert(`Уровень: ${e.target.textContent}`);
        });
    });
}

function animate() {
    requestAnimationFrame(animate);
    
    if (boardGroup) {
        boardGroup.rotation.y += 0.001;
        piecesGroup.rotation.y += 0.001;
    }
    
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('load', init);

