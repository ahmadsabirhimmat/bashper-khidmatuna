// Runs fn after the current task, so an effect body never writes state synchronously.
// The returned function cancels the pending call and is used as the effect cleanup.
// fn is the callback to run once the current task finishes.
export const afterPaint = (fn) => {
  const timer = setTimeout(fn, 0);
  return () => clearTimeout(timer);
};
