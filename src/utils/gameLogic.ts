// src/utils/gameLogic.ts
import type { Ref } from 'vue';

// Tile type definition
export interface Tile {
  color: string;
  type: number;
  id: number;
}

export interface Position {
  row: number;
  col: number;
}

// Game state interface
export interface GameState {
  score: number;
  moves: number;
  level: number;
}

// Tile types for the game
export const tileTypes = [
  'bg-red-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-indigo-500'
];

// Grid size
export const gridSize = 7;

// Find all connected matches with cross-direction logic
export const findConnectedMatches = (gameGrid: Ref<Tile[][]>): Position[] => {
  const allMatches: Position[] = [];
  const matchedPositions = new Set<string>();
  
  // Check each position in the grid
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const tileType = gameGrid.value[row][col].type;
      if (tileType === -1) continue; // Skip removed tiles
      
      const posKey = `${row},${col}`;
      if (matchedPositions.has(posKey)) continue; // Skip already matched tiles
      
      // Check horizontal matches
      const horizontalMatches = findHorizontalMatches(gameGrid, row, col, tileType);
      // Check vertical matches
      const verticalMatches = findVerticalMatches(gameGrid, row, col, tileType);
      
      // New logic: if one direction has 3+ and the other has 2+, both are included
      if ((horizontalMatches.length >= 3 && verticalMatches.length >= 2) || 
          (horizontalMatches.length >= 2 && verticalMatches.length >= 3)) {
        // Add all horizontal matches
        horizontalMatches.forEach(match => {
          const matchKey = `${match.row},${match.col}`;
          if (!matchedPositions.has(matchKey)) {
            matchedPositions.add(matchKey);
            allMatches.push(match);
          }
        });
        
        // Add all vertical matches
        verticalMatches.forEach(match => {
          const matchKey = `${match.row},${match.col}`;
          if (!matchedPositions.has(matchKey)) {
            matchedPositions.add(matchKey);
            allMatches.push(match);
          }
        });
      }
      // Original logic: if either direction has 3 or more matches, include both directions
      else if (horizontalMatches.length >= 3 || verticalMatches.length >= 3) {
        // Add all horizontal matches
        horizontalMatches.forEach(match => {
          const matchKey = `${match.row},${match.col}`;
          if (!matchedPositions.has(matchKey)) {
            matchedPositions.add(matchKey);
            allMatches.push(match);
          }
        });
        
        // Add all vertical matches
        verticalMatches.forEach(match => {
          const matchKey = `${match.row},${match.col}`;
          if (!matchedPositions.has(matchKey)) {
            matchedPositions.add(matchKey);
            allMatches.push(match);
          }
        });
      }
    }
  }
  
  return allMatches;
};

// Find horizontal matches starting from a position
export const findHorizontalMatches = (gameGrid: Ref<Tile[][]>, startRow: number, startCol: number, tileType: number): Position[] => {
  const matches: Position[] = [];
  
  // Check left
  for (let col = startCol; col >= 0; col--) {
    if (gameGrid.value[startRow][col].type === tileType && tileType !== -1) {
      matches.push({row: startRow, col});
    } else {
      break;
    }
  }
  
  // Check right (excluding the starting position if it was already added)
  for (let col = startCol + 1; col < gridSize; col++) {
    if (gameGrid.value[startRow][col].type === tileType && tileType !== -1) {
      matches.push({row: startRow, col});
    } else {
      break;
    }
  }
  
  return matches;
};

// Find vertical matches starting from a position
export const findVerticalMatches = (gameGrid: Ref<Tile[][]>, startRow: number, startCol: number, tileType: number): Position[] => {
  const matches: Position[] = [];
  
  // Check up
  for (let row = startRow; row >= 0; row--) {
    if (gameGrid.value[row][startCol].type === tileType && tileType !== -1) {
      matches.push({row, col: startCol});
    } else {
      break;
    }
  }
  
  // Check down (excluding the starting position if it was already added)
  for (let row = startRow + 1; row < gridSize; row++) {
    if (gameGrid.value[row][startCol].type === tileType && tileType !== -1) {
      matches.push({row, col: startCol});
    } else {
      break;
    }
  }
  
  return matches;
};

// Get all empty positions in the grid
export const getEmptyPositions = (gameGrid: Ref<Tile[][]>): Position[] => {
  const emptyPositions: Position[] = [];
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      if (gameGrid.value[row][col].type === -1) {
        emptyPositions.push({row, col});
      }
    }
  }
  
  return emptyPositions;
};

// Generate new tiles with intelligent logic
export const generateNewTiles = (
  gameGrid: Ref<Tile[][]>, 
  positions: Position[], 
  tileId: number,
  findAndRemoveMatches: () => void
): number => {
  // Get all empty positions in the grid
  const emptyPositions = getEmptyPositions(gameGrid);
  
  // If no empty positions, return
  if (emptyPositions.length === 0) {
    return tileId;
  }
  
  // Calculate probability of generating new tiles based on empty positions
  let numNewTiles = 0;
  if (emptyPositions.length <= 3) {
    // When there are very few empty positions, rarely generate new tiles
    if (Math.random() < 0.5) { // 50% chance to generate 0 tiles
      numNewTiles = 0;
    } else {
      // 50% chance to generate 1-2 tiles
      numNewTiles = Math.min(emptyPositions.length, Math.floor(Math.random() * 2) + 1);
    }
  } else if (emptyPositions.length <= 6) {
    // When there are few empty positions, sometimes generate new tiles
    const probability = 0.3 + (emptyPositions.length / 10); // 30-60% chance
    if (Math.random() < probability) {
      numNewTiles = Math.min(emptyPositions.length, Math.floor(Math.random() * 3)); // 0-2 tiles
    } else {
      numNewTiles = 0;
    }
  } else {
    // When there are many empty positions, often generate new tiles
    numNewTiles = Math.min(emptyPositions.length, Math.floor(Math.random() * 3)); // 0-2 tiles
  }
  
  console.log(`Empty positions: ${emptyPositions.length}, Generating ${numNewTiles} new tiles`);
  
  // Generate new tiles in random empty positions
  const shuffledEmptyPositions = [...emptyPositions].sort(() => Math.random() - 0.5);
  
  for (let i = 0; i < numNewTiles; i++) {
    if (i < shuffledEmptyPositions.length) {
      const pos = shuffledEmptyPositions[i];
      const type = Math.floor(Math.random() * tileTypes.length);
      gameGrid.value[pos.row][pos.col] = {
        color: tileTypes[type],
        type: type,
        id: tileId++
      };
      console.log(`Generated new tile at row: ${pos.row}, col: ${pos.col}`);
    }
  }
  
  // Check for matches after generating new tiles
  if (numNewTiles > 0) {
    setTimeout(() => {
      findAndRemoveMatches();
    }, 100);
  }
  
  return tileId;
};