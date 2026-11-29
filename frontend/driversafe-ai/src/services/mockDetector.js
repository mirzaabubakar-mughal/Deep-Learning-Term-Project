// Placeholder detector used while the Python backend is not connected.
// It always reports "awake" unless the dashboard simulate switch is on.
let simulateSleepy = false;

export function setMockSleepy(value) {
  simulateSleepy = value;
}

export function mockPredict() {
  const probability = simulateSleepy ? 0.98 : 0.02;
  return Promise.resolve({
    status: simulateSleepy ? "sleepy" : "awake",
    bbox: { x: 0.3, y: 0.38, w: 0.4, h: 0.16 },
    eyes: [
      { name: "left", probability, box: { x: 0.32, y: 0.4, w: 0.15, h: 0.1 } },
      { name: "right", probability, box: { x: 0.53, y: 0.4, w: 0.15, h: 0.1 } },
    ],
    gradcam: null,
  });
}
