import { useEffect, useState } from "react";
import { SOURCE_MODES } from "../config/constants.js";

// Connects either the webcam or an uploaded file to the <video> element.
export default function useVideoSource(videoRef) {
  const [mode, setMode] = useState(SOURCE_MODES.WEBCAM);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    let stream = null;
    let objectUrl = null;
    let cancelled = false;
    setError(null);
    setReady(false);

    async function attach() {
      if (mode === SOURCE_MODES.WEBCAM) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          if (cancelled) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          video.srcObject = stream;
          video.muted = true;
          await video.play();
          setReady(true);
        } catch {
          if (!cancelled) setError("Camera unavailable. Allow camera access in your browser and try again.");
        }
      } else if (file) {
        objectUrl = URL.createObjectURL(file);
        video.srcObject = null;
        video.src = objectUrl;
        setReady(true);
      }
    }

    attach();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      video.pause();
      video.srcObject = null;
      video.removeAttribute("src");
      video.load();
    };
  }, [mode, file, videoRef]);

  return { mode, setMode, file, setFile, error, ready };
}
