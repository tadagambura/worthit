// Whether the start-up animation has finished. Anything full-screen at launch (the app-open ad,
// the All Access offer) waits for it, so nothing covers the animation.
let finished = false;
const waiting: (() => void)[] = [];

export const startupFinished = () => finished;

export function finishStartup(): void {
  if (finished) return;
  finished = true;
  waiting.splice(0).forEach((resolve) => resolve());
}

export function whenStartupDone(): Promise<void> {
  return finished ? Promise.resolve() : new Promise((resolve) => waiting.push(resolve));
}

// The visit in which someone finishes the welcome. Ads, and the ad consent form, wait until they
// next come back to the app or reopen it, so nothing covers the first thing they came to do.
let firstVisit = false;
const waitingForReturn: (() => void)[] = [];

export function beginFirstVisit(): void {
  firstVisit = true;
}

export function endFirstVisit(): void {
  firstVisit = false;
  waitingForReturn.splice(0).forEach((resolve) => resolve());
}

export function whenFirstVisitOver(): Promise<void> {
  return firstVisit ? new Promise((resolve) => waitingForReturn.push(resolve)) : Promise.resolve();
}
