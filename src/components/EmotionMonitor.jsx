
import { useEffect, useRef, useState } from 'react';
import './EmotionMonitor.css';

function EmotionMonitor() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const startCamera = async () => {
    setCameraError('');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported. Use localhost or HTTPS.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch (error) {
      setCameraError(
        error.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access.'
          : error.message || 'Unable to access camera.'
      );
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <section className="emotion-monitor">
      <div className="monitor-heading">
        <div>
          <span className="monitor-label">EMOTICORE AI</span>
          <h3>Emotion Monitor</h3>
        </div>

        <span className={cameraActive ? 'camera-status active' : 'camera-status'}>
          {cameraActive ? '● Camera On' : '● Camera Off'}
        </span>
      </div>

      <div className="camera-preview">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
        />

        {!cameraActive && (
          <div className="camera-placeholder">
            <span>📷</span>
            <p>Camera preview will appear here</p>
          </div>
        )}
      </div>

      {cameraError && (
        <p className="camera-error">{cameraError}</p>
      )}

      <div className="camera-controls">
        {!cameraActive ? (
          <button onClick={startCamera}>
            Start Camera
          </button>
        ) : (
          <button onClick={stopCamera} className="stop-camera">
            Stop Camera
          </button>
        )}
      </div>

      <p className="monitor-note">
        Your camera is used for live emotion analysis.
        Camera access can be stopped anytime.
      </p>
    </section>
  );
}

export default EmotionMonitor;
