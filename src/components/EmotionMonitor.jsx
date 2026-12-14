
/* =====================================================
   1. IMPORTS
   -----------------------------------------------------
   Import React hooks for managing camera references,
   component state and cleanup operations.
   Also import the component's CSS file.
===================================================== */

import { useEffect, useRef, useState } from 'react';
import './EmotionMonitor.css';


/* =====================================================
   2. EMOTION MONITOR COMPONENT
   -----------------------------------------------------
   Provides a camera preview interface for EmotiCore.
   Handles camera access, video streaming, camera status
   and error messages.
===================================================== */

function EmotionMonitor() {

  /* ---------------------------------------------------
     2.1 VIDEO AND STREAM REFERENCES
     ---------------------------------------------------
     videoRef: References the HTML video element.
     streamRef: Stores the active camera media stream.
  --------------------------------------------------- */

  const videoRef = useRef(null);
  const streamRef = useRef(null);


  /* ---------------------------------------------------
     2.2 CAMERA STATES
     ---------------------------------------------------
     cameraActive: Tracks whether the camera is running.
     cameraError: Stores camera access error messages.
  --------------------------------------------------- */

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');


  /* ===================================================
     3. START CAMERA FUNCTION
     -----------------------------------------------------
     Requests camera permission, obtains the video stream
     and displays the live camera preview.
  =================================================== */

  const startCamera = async () => {

    // Clear any previous camera error.
    setCameraError('');

    try {

      /* -------------------------------------------------
         3.1 CHECK CAMERA SUPPORT
         -------------------------------------------------
         Verify that the browser supports getUserMedia.
         Camera access generally requires localhost or
         a secure HTTPS connection.
      ------------------------------------------------- */

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported. Use localhost or HTTPS.');
      }


      /* -------------------------------------------------
         3.2 REQUEST CAMERA ACCESS
         -------------------------------------------------
         Requests access to the user's front-facing camera.
         Preferred video resolution is 640 x 480.
         Audio recording is disabled.
      ------------------------------------------------- */

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });


      /* -------------------------------------------------
         3.3 STORE AND DISPLAY CAMERA STREAM
         -------------------------------------------------
         Save the stream in streamRef and attach it to
         the video element for live preview.
      ------------------------------------------------- */

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        // Start playing the camera preview.
        await videoRef.current.play();

        // Update camera status after successful playback.
        setCameraActive(true);
      }

    } catch (error) {

      /* -------------------------------------------------
         3.4 HANDLE CAMERA ERRORS
         -------------------------------------------------
         Display a specific message for denied permission.
         Otherwise, display the available error message.
      ------------------------------------------------- */

      setCameraError(
        error.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access.'
          : error.message || 'Unable to access camera.'
      );
    }
  };


  /* ===================================================
     4. STOP CAMERA FUNCTION
     -----------------------------------------------------
     Stops all active camera tracks, removes the video
     stream and updates the camera status.
  =================================================== */

  const stopCamera = () => {

    // Stop all tracks associated with the camera stream.
    streamRef.current?.getTracks().forEach((track) => track.stop());

    // Clear the stored camera stream.
    streamRef.current = null;

    // Remove the stream from the video element.
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Update camera status to inactive.
    setCameraActive(false);
  };


  /* ===================================================
     5. CAMERA CLEANUP
     -----------------------------------------------------
     Stops the camera stream when the component is
     removed from the application.
  =================================================== */

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);


  /* ===================================================
     6. EMOTION MONITOR USER INTERFACE
     -----------------------------------------------------
     Displays the camera preview, current camera status,
     error messages and camera control buttons.
  =================================================== */

  return (
    <section className="emotion-monitor">

      {/* Component heading and current camera status */}
      <div className="monitor-heading">
        <div>
          <span className="monitor-label">EMOTICORE AI</span>
          <h3>Emotion Monitor</h3>
        </div>

        {/* Show camera status based on cameraActive state */}
        <span className={cameraActive ? 'camera-status active' : 'camera-status'}>
          {cameraActive ? '● Camera On' : '● Camera Off'}
        </span>
      </div>


      {/* -------------------------------------------------
         6.1 CAMERA PREVIEW
         -------------------------------------------------
         Video element displays the live camera stream.
         Placeholder appears when the camera is inactive.
      ------------------------------------------------- */}

      <div className="camera-preview">

        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
        />

        {/* Display placeholder when camera is not active */}
        {!cameraActive && (
          <div className="camera-placeholder">
            <span>📷</span>
            <p>Camera preview will appear here</p>
          </div>
        )}
      </div>


      {/* -------------------------------------------------
         6.2 CAMERA ERROR MESSAGE
         -------------------------------------------------
         Displays an error message only when camera
         access or playback fails.
      ------------------------------------------------- */}

      {cameraError && (
        <p className="camera-error">{cameraError}</p>
      )}


      {/* -------------------------------------------------
         6.3 CAMERA CONTROLS
         -------------------------------------------------
         Displays Start Camera or Stop Camera button
         according to the current camera state.
      ------------------------------------------------- */}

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


      {/* Informational message about camera usage */}
      <p className="monitor-note">
        Your camera is used for live emotion analysis.
        Camera access can be stopped anytime.
      </p>

    </section>
  );
}


/* =====================================================
   7. EXPORT COMPONENT
   -----------------------------------------------------
   Allows EmotionMonitor to be imported and used
   in other pages or components.
===================================================== */

export default EmotionMonitor;
