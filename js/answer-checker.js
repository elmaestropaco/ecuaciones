import {
  checkNumberAnswer,
  checkTwoRoots,
  checkAlgebraicExpression,
} from './math-utils.js';

/**
 * Comprueba la respuesta del usuario frente al ejercicio generado.
 * userInput depende de exercise.answerType:
 *  - 'number': { value: string }
 *  - 'expression': { value: string }
 *  - 'two_roots': { r1: string, r2: string, noSolution: boolean }
 *  - 'system': { x: string, y: string }
 *  - 'choice': { selectedIndex: number | null }
 *  - 'multi_number': { values: string[] }
 */
export function checkExerciseAnswer(exercise, userInput) {
  switch (exercise.answerType) {
    case 'number':
      return checkNumberAnswer(userInput.value, exercise.answerValue);

    case 'expression':
      return checkAlgebraicExpression(userInput.value, exercise.expectedExpr, {
        requireNoParens: Boolean(exercise.requireNoParens),
      });

    case 'two_roots':
      if (exercise.roots.length === 0) {
        return Boolean(userInput.noSolution);
      }
      if (userInput.noSolution) return false;
      return checkTwoRoots(userInput.r1, userInput.r2, exercise.roots);

    case 'system':
      return (
        checkNumberAnswer(userInput.x, exercise.x) &&
        checkNumberAnswer(userInput.y, exercise.y)
      );

    case 'choice':
      return userInput.selectedIndex === exercise.correctIndex;

    case 'multi_number':
      if (!Array.isArray(userInput.values)) return false;
      return exercise.fields.every((field, idx) =>
        checkNumberAnswer(userInput.values[idx], field.expected)
      );

    default:
      return false;
  }
}
