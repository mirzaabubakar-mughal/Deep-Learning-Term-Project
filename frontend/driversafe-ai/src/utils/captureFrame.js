// Draws the current video frame to a canvas and returns it as a JPEG blob.
export function captureFrame(video, quality = 0.8) {
  return new Promise((resolve) => {
    if (!video || !video.videoWidth) {
      resolve(null);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(resolve, "image/jpeg", quality);
  });
}
