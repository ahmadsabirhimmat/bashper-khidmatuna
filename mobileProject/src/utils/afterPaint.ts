// Runs a callback after the current task, so an effect body never writes state
// synchronously. Callers return the result as their effect cleanup.
// run is the callback to start. The returned function cancels it if the effect
// is cleaned up before the callback fires.
export const afterPaint = (run: () => void): (() => void) => {
  const timer = setTimeout(run, 0);
  return () => clearTimeout(timer);
};
