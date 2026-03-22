"use client";

import { useMemo, useState } from "react";
import styles from "../page.module.css";
import Square from "./Square";

const BOARD_SIZE = 8;

function createInitialBoard() {
  const board = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = {
          color: "black",
          king: false,
        };
      }
    }
  }

  for (let row = 5; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = {
          color: "white",
          king: false,
        };
      }
    }
  }

  return board;
}

function isInsideBoard(row, col) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function getMoveDirections(piece) {
  if (piece.king) {
    return [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];
  }

  return piece.color === "white"
    ? [
        [-1, -1],
        [-1, 1],
      ]
    : [
        [1, -1],
        [1, 1],
      ];
}

function getCaptureDirections() {
  return [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
}

function getValidMoves(board, row, col, onlyCaptures = false) {
  const piece = board[row][col];
  if (!piece) return [];

  const normalMoves = [];
  const captureMoves = [];

  if (piece.king) {
    const directions = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];

    for (const [dRow, dCol] of directions) {
      let currentRow = row + dRow;
      let currentCol = col + dCol;
      let enemyFound = null;

      while (isInsideBoard(currentRow, currentCol)) {
        const currentSquare = board[currentRow][currentCol];

        if (!enemyFound) {
          if (!currentSquare) {
            if (!onlyCaptures) {
              normalMoves.push({
                row: currentRow,
                col: currentCol,
                capture: null,
              });
            }
          } else if (currentSquare.color === piece.color) {
            break;
          } else {
            enemyFound = {
              row: currentRow,
              col: currentCol,
            };
          }
        } else {
          if (currentSquare) {
            break;
          }

          captureMoves.push({
            row: currentRow,
            col: currentCol,
            capture: {
              row: enemyFound.row,
              col: enemyFound.col,
            },
          });
        }

        currentRow += dRow;
        currentCol += dCol;
      }
    }

    return captureMoves.length > 0 ? captureMoves : normalMoves;
  }

  const moveDirections = getMoveDirections(piece);
  const captureDirections = getCaptureDirections();

  if (!onlyCaptures) {
    for (const [dRow, dCol] of moveDirections) {
      const nextRow = row + dRow;
      const nextCol = col + dCol;

      if (isInsideBoard(nextRow, nextCol) && !board[nextRow][nextCol]) {
        normalMoves.push({
          row: nextRow,
          col: nextCol,
          capture: null,
        });
      }
    }
  }

  for (const [dRow, dCol] of captureDirections) {
    const middleRow = row + dRow;
    const middleCol = col + dCol;
    const jumpRow = row + dRow * 2;
    const jumpCol = col + dCol * 2;

    if (!isInsideBoard(middleRow, middleCol)) continue;
    if (!isInsideBoard(jumpRow, jumpCol)) continue;

    const middlePiece = board[middleRow][middleCol];
    const landingSquare = board[jumpRow][jumpCol];

    if (middlePiece && middlePiece.color !== piece.color && !landingSquare) {
      captureMoves.push({
        row: jumpRow,
        col: jumpCol,
        capture: {
          row: middleRow,
          col: middleCol,
        },
      });
    }
  }

  return captureMoves.length > 0 ? captureMoves : normalMoves;
}

function getAllCapturePieces(board, turn) {
  const piecesWithCapture = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];

      if (!piece || piece.color !== turn) continue;

      const captures = getValidMoves(board, row, col, true);

      if (captures.length > 0) {
        piecesWithCapture.push({ row, col });
      }
    }
  }

  return piecesWithCapture;
}

export default function Board() {
  const [board, setBoard] = useState(createInitialBoard);
  const [selected, setSelected] = useState(null);
  const [turn, setTurn] = useState("white");
  const [mustContinueCapture, setMustContinueCapture] = useState(false);

  const forcedCapturePieces = useMemo(() => {
    if (mustContinueCapture) return [];
    return getAllCapturePieces(board, turn);
  }, [board, turn, mustContinueCapture]);

  const validMoves = useMemo(() => {
    if (!selected) return [];

    if (mustContinueCapture) {
      return getValidMoves(board, selected.row, selected.col, true);
    }

    const hasForcedCapture = forcedCapturePieces.length > 0;
    return getValidMoves(board, selected.row, selected.col, hasForcedCapture);
  }, [board, selected, mustContinueCapture, forcedCapturePieces]);

  function isForcedPiece(row, col) {
    return forcedCapturePieces.some(
      (piece) => piece.row === row && piece.col === col,
    );
  }

  function handleSquareClick(row, col) {
    const piece = board[row][col];
    const hasForcedCapture = forcedCapturePieces.length > 0;

    if (piece && piece.color === turn) {
      if (mustContinueCapture) {
        const sameSelected = selected?.row === row && selected?.col === col;

        if (sameSelected) return;
        return;
      }

      if (hasForcedCapture && !isForcedPiece(row, col)) {
        return;
      }

      const sameSelected = selected?.row === row && selected?.col === col;

      setSelected(sameSelected ? null : { row, col });
      return;
    }

    if (!selected) return;

    const move = validMoves.find((m) => m.row === row && m.col === col);
    if (!move) return;

    const newBoard = board.map((line) => [...line]);
    const movingPiece = { ...newBoard[selected.row][selected.col] };

    newBoard[selected.row][selected.col] = null;
    newBoard[row][col] = movingPiece;

    let madeCapture = false;

    if (move.capture) {
      newBoard[move.capture.row][move.capture.col] = null;
      madeCapture = true;
    }

    if (movingPiece.color === "white" && row === 0) {
      movingPiece.king = true;
    }

    if (movingPiece.color === "black" && row === BOARD_SIZE - 1) {
      movingPiece.king = true;
    }

    if (madeCapture) {
      const nextCaptures = getValidMoves(newBoard, row, col, true);

      if (nextCaptures.length > 0) {
        setBoard(newBoard);
        setSelected({ row, col });
        setMustContinueCapture(true);
        return;
      }
    }

    setBoard(newBoard);
    setSelected(null);
    setMustContinueCapture(false);
    setTurn((prev) => (prev === "white" ? "black" : "white"));
  }

  function restartGame() {
    setBoard(createInitialBoard());
    setSelected(null);
    setTurn("white");
    setMustContinueCapture(false);
  }

  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <div className={styles.topBar}>
          <p className={styles.status}>
            Turno: <strong>{turn === "white" ? "Brancas" : "Pretas"}</strong>
          </p>

          <button className={styles.button} onClick={restartGame}>
            Reiniciar
          </button>
        </div>

        <div className={styles.board}>
          {board.map((line, row) =>
            line.map((piece, col) => {
              const isDark = (row + col) % 2 === 1;
              const isSelected = selected?.row === row && selected?.col === col;
              const isMoveTarget = validMoves.some(
                (move) => move.row === row && move.col === col,
              );

              return (
                <Square
                  key={`${row}-${col}`}
                  row={row}
                  col={col}
                  piece={piece}
                  isDark={isDark}
                  isSelected={isSelected}
                  isMoveTarget={isMoveTarget}
                  isForcedPiece={isForcedPiece(row, col)}
                  onClick={handleSquareClick}
                />
              );
            }),
          )}
        </div>
      </div>
    </main>
  );
}
