// Placeholder detector used while the Python backend is not connected.
// It always reports "awake" unless the dashboard simulate switch is on.
let simulateSleepy = false;

export function setMockSleepy(value) {
  simulateSleepy = value;
}

export function mockPredict() {
  return Promise.resolve({
    status: simulateSleepy ? "sleepy" : "awake",
    bbox: { x: 0.3, y: 0.38, w: 0.4, h: 0.16 },
    gradcam: null,
  });
}
