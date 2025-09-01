# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Vue 3 + TypeScript + Vite project for a match-3 puzzle game called "Merge City". The game features a dynamic grid system where players can move tiles to create matches of 3 or more connected tiles of the same type, either horizontally or vertically. The game evolves through different city states as the player's population grows.

## Code Architecture

### Main Components
- `src/App.vue` - Root component that imports and renders the game board
- `src/components/GameBoard.vue` - Main game component containing all game logic and UI
- `src/components/SkillSelection.vue` - Skill selection UI for roguelike skill system
- `src/components/SkillList.vue` - Component to display and use acquired skills
- `src/components/Message.vue` - Component to display game messages
- `src/components/NextLevel.vue` - Component to display next level progress
- `src/utils/gameLogic.ts` - Core game logic functions for finding matches, generating tiles, etc.
- `src/utils/skills.ts` - Skill system implementation with different skill types and effects
- `src/utils/board.ts` - Board state management
- `src/utils/state.ts` - Game state management
- `src/gameSettings/tile.ts` - Tile configuration and management system
- `src/gameSettings/cityStates.ts` - City state progression system
- `src/utils/block.ts` - Block configuration and management system

### Key Data Structures
- `Tile` interface - Represents a game tile with color, type, kind, level, and ID
- `Block` interface - Represents a game block with color, type, level, value, and happiness
- `Position` interface - Represents a row/column position in the grid
- `GameState` interface - Tracks score, moves, level, and skill threshold index
- `Skill` interface - Represents a skill with effect type, usage type, and effect function
- `CityState` interface - Represents a city state with level, population requirements, and grid settings

### Game Mechanics
- Dynamic grid size: Grid size increases with city level (5x5 to 7x7)
- Tile types: Tiles are now organized by kind (population, energy, money, happiness) and level (1-5)
- Match detection: Finds connected matches in both horizontal and vertical directions
- Special 3-merge logic: If one direction has 3+ matches and another has 2+ matches, both are included
- Skill system: Players can acquire skills through a roguelike progression system
- Skill types: Skills can be reusable or one-time use, with different effect types (all tiles, target tile, row, column, adjacent)
- City progression: Players progress through different city states (village, town, city, etc.) based on population and happiness
- Resource management: Players manage population, money, energy, and happiness resources

## Development Commands

### Development Server
```bash
npm run dev
```
Starts the development server with hot reloading.

### Building for Production
```bash
npm run build
```
Compiles TypeScript and builds the application for production.

### Preview Production Build
```bash
npm run preview
```
Previews the production build locally.

## Key Implementation Details

1. The game uses Vue 3's Composition API with `<script setup>` syntax
2. Reactive state management with `ref` and `reactive` from Vue
3. Tailwind CSS for styling with utility classes
4. Game logic is split between component methods (UI interactions) and utility functions (core logic)
5. Tile matching algorithm checks both horizontal and vertical directions for connected matches
6. Intelligent tile generation based on number of empty positions
7. Tile system is now organized by kind (population, energy, money, happiness) and level (1-5) for better management
8. All tile-related configurations are centralized in `src/gameSettings/tile.ts` and `src/utils/block.ts`
9. Skill system with roguelike progression where players select from 3 random skills at population thresholds
10. Skill effects can target all tiles, specific tiles, rows, columns, or adjacent tiles
11. Skills can be reusable or one-time use with permanent effects
12. City state progression system that changes grid size and requirements based on population and happiness
13. Resource management system for population, money, energy, and happiness