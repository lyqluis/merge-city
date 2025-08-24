<script setup lang="ts">
import { ref, reactive } from 'vue';
import { findConnectedMatches, generateNewTiles, tileTypes, gridSize, type Tile, type Position } from '../utils/gameLogic';

// Game state
const gameState = reactive({
  score: 0,
  moves: 30,
  level: 1
});

// Define refs before functions that use them
const gameGrid = ref<Tile[][]>([]);
const selectedTile = ref<{ row: number; col: number } | null>(null);
const movedTile = ref<{ row: number; col: number } | null>(null);
let tileId = 0;

// Define functions
const initializeGrid = () => {
  // Create an empty grid first
  const newGrid: Tile[][] = [];
  for (let i = 0; i < gridSize; i++) {
    const row: Tile[] = [];
    for (let j = 0; j < gridSize; j++) {
      row.push({
        color: 'bg-gray-300',
        type: -1, // Mark as empty
        id: tileId++
      });
    }
    newGrid.push(row);
  }
  gameGrid.value = newGrid;
  
  // Generate random initial tiles (about 30% of the grid)
  const numInitialTiles = Math.floor(gridSize * gridSize * 0.3);
  generateInitialTiles(numInitialTiles);
};

// Generate initial random tiles
const generateInitialTiles = (numTiles: number) => {
  let tilesGenerated = 0;
  
  while (tilesGenerated < numTiles) {
    // Pick a random position
    const row = Math.floor(Math.random() * gridSize);
    const col = Math.floor(Math.random() * gridSize);
    
    // If position is empty, generate a tile there
    if (gameGrid.value[row][col].type === -1) {
      const type = Math.floor(Math.random() * tileTypes.length);
      gameGrid.value[row][col] = {
        color: tileTypes[type],
        type: type,
        id: tileId++
      };
      tilesGenerated++;
    }
  }
  
  // Check for matches after initial tile generation
  findAndRemoveMatches();
};

// Remove matched tiles and generate new tiles
const removeMatches = (matches: Position[]) => {
  // Update score
  gameState.score += matches.length * 10;
  
  // Collect positions of removed tiles
  const removedPositions: Position[] = [];
  
  // Remove tiles (except the moved tile)
  matches.forEach(pos => {
    // Don't remove the moved tile
    if (movedTile.value && movedTile.value.row === pos.row && movedTile.value.col === pos.col) {
      console.log(`Preserving moved tile at row: ${pos.row}, col: ${pos.col}`);
      return;
    }
    
    // Remove the tile
    gameGrid.value[pos.row][pos.col].color = 'bg-gray-300';
    gameGrid.value[pos.row][pos.col].type = -1; // Mark as removed
    removedPositions.push({row: pos.row, col: pos.col});
  });
  
  // Generate new tiles in removed positions
  if (removedPositions.length > 0) {
    tileId = generateNewTiles(gameGrid, removedPositions, tileId, findAndRemoveMatches);
  }
  
  return matches.length;
};

// Find and remove matches
const findAndRemoveMatches = () => {
  const matches = findConnectedMatches(gameGrid);
  if (matches.length > 0) {
    console.log(`Found ${matches.length} matching tiles`);
    removeMatches(matches);
    // Decrease moves only if a tile was actually moved
    if (movedTile.value) {
      gameState.moves--;
    }
  } else {
    // No matches found, clear moved tile
    movedTile.value = null;
  }
};

// Handle tile click
const handleTileClick = (row: number, col: number) => {
  // If clicking on an empty tile
  if (gameGrid.value[row][col].type === -1) {
    // If a tile is selected and the empty position is adjacent, move the tile there
    if (selectedTile.value) {
      // Check if the empty position is adjacent to the selected tile
      const isAdjacent = 
        (Math.abs(selectedTile.value.row - row) === 1 && selectedTile.value.col === col) ||
        (Math.abs(selectedTile.value.col - col) === 1 && selectedTile.value.row === row);
        
      if (isAdjacent) {
        // Move the selected tile to the empty position
        movedTile.value = { row, col };
        moveTileToEmptyPosition(selectedTile.value.row, selectedTile.value.col, row, col);
        findAndRemoveMatches();
        selectedTile.value = null;
        return;
      }
    }
    // If no tile is selected or not adjacent, do nothing
    return;
  }
  
  // If clicking on a tile (non-empty)
  // If no tile is currently selected, select this tile
  if (!selectedTile.value) {
    selectedTile.value = { row, col };
    console.log(`Selected tile at row: ${row}, col: ${col}`);
    return;
  }

  // If clicking the same tile, deselect it
  if (selectedTile.value.row === row && selectedTile.value.col === col) {
    selectedTile.value = null;
    console.log('Deselected tile');
    return;
  }

  // Check if tiles are adjacent (horizontally or vertically)
  const isAdjacent = 
    (Math.abs(selectedTile.value.row - row) === 1 && selectedTile.value.col === col) ||
    (Math.abs(selectedTile.value.col - col) === 1 && selectedTile.value.row === row);

  if (isAdjacent) {
    // Swap with existing tile
    movedTile.value = { row, col };
    swapTiles(selectedTile.value.row, selectedTile.value.col, row, col);
    findAndRemoveMatches();
    selectedTile.value = null;
  } else {
    // Select the new tile instead
    selectedTile.value = { row, col };
    console.log(`Selected new tile at row: ${row}, col: ${col}`);
  }
};

// Swap two tiles
const swapTiles = (row1: number, col1: number, row2: number, col2: number) => {
  const temp = gameGrid.value[row1][col1];
  gameGrid.value[row1][col1] = gameGrid.value[row2][col2];
  gameGrid.value[row2][col2] = temp;
  console.log(`Swapped tiles at (${row1},${col1}) and (${row2},${col2})`);
};

// Move a tile to an empty position
const moveTileToEmptyPosition = (fromRow: number, fromCol: number, toRow: number, toCol: number) => {
  gameGrid.value[toRow][toCol] = { ...gameGrid.value[fromRow][fromCol] };
  gameGrid.value[fromRow][fromCol] = {
    color: 'bg-gray-300',
    type: -1,
    id: tileId++
  };
  console.log(`Moved tile from (${fromRow},${fromCol}) to (${toRow},${toCol})`);
};

// Generate a new tile (for testing purposes)
const generateNewTile = (row: number, col: number) => {
  // Only generate if position is empty
  if (gameGrid.value[row][col].type === -1) {
    const type = Math.floor(Math.random() * tileTypes.length);
    gameGrid.value[row][col] = {
      color: tileTypes[type],
      type: type,
      id: tileId++
    };
    
    // Check for matches after generating new tile
    findAndRemoveMatches();
  }
};

// Check if a tile is selected
const isSelected = (row: number, col: number) => {
  return selectedTile.value && selectedTile.value.row === row && selectedTile.value.col === col;
};

// Check if a tile is the moved tile
const isMovedTile = (row: number, col: number) => {
  return movedTile.value && movedTile.value.row === row && movedTile.value.col === col;
};

// Check if a position is empty
const isEmpty = (row: number, col: number) => {
  return gameGrid.value[row][col].type === -1;
};

// Check if a tile is adjacent to the selected tile
const isAdjacentToSelected = (row: number, col: number) => {
  if (!selectedTile.value) return false;
  
  const { row: selectedRow, col: selectedCol } = selectedTile.value;
  return (
    (Math.abs(selectedRow - row) === 1 && selectedCol === col) ||
    (Math.abs(selectedCol - col) === 1 && selectedRow === row)
  );
};

// Initialize the grid
initializeGrid();
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
    <h1 class="text-3xl font-bold mb-6 text-gray-800">Merge City</h1>
    
    <!-- Game info section -->
    <div class="w-full max-w-md flex justify-between items-center mb-4">
      <div class="bg-white rounded-lg shadow-md p-3">
        <p class="text-sm text-gray-600">Score</p>
        <p class="text-xl font-bold text-gray-800">{{ gameState.score }}</p>
      </div>
      
      <div class="bg-white rounded-lg shadow-md p-3">
        <p class="text-sm text-gray-600">Moves</p>
        <p class="text-xl font-bold text-gray-800">{{ gameState.moves }}</p>
      </div>
      
      <div class="bg-white rounded-lg shadow-md p-3">
        <p class="text-sm text-gray-600">Level</p>
        <p class="text-xl font-bold text-gray-800">{{ gameState.level }}</p>
      </div>
    </div>
    
    <!-- Game grid -->
    <div class="grid grid-cols-7 gap-1 bg-gray-300 p-2 rounded-lg shadow-lg">
      <template v-for="(row, rowIndex) in gameGrid" :key="rowIndex">
        <div
          v-for="(tile, colIndex) in row"
          :key="tile.id"
          :class="[
            'w-12 h-12 rounded-md flex items-center justify-center cursor-pointer transition-all duration-300',
            tile.color,
            'shadow-sm',
            isSelected(rowIndex, colIndex) ? 'ring-4 ring-white ring-opacity-80 scale-90' : '',
            isMovedTile(rowIndex, colIndex) ? 'ring-4 ring-yellow-400 ring-opacity-80 animate-pulse' : '',
            isEmpty(rowIndex, colIndex) ? 'bg-gray-200' : '',
            isAdjacentToSelected(rowIndex, colIndex) ? 'opacity-90 ring-2 ring-white' : 'hover:opacity-90'
          ]"
          @click="() => handleTileClick(rowIndex, colIndex)"
        >
          <!-- You can add icons or images here for different tile types -->
          <span class="text-white font-bold text-xs"></span>
        </div>
      </template>
    </div>
    
    <!-- Game controls -->
    <div class="mt-6 flex gap-3">
      <button 
        class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
        @click="generateNewTile(0, 0)"
      >
        Generate New Tile
      </button>
      <button class="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors">
        Shuffle
      </button>
      <button class="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors">
        Reset
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Add any additional styles here if needed */
</style>