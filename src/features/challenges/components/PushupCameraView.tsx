import React, { useRef } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

interface PushupCameraViewProps {
  onMessage: (data: string) => void;
  facing?: "front" | "back";
}

export default function PushupCameraView({
  onMessage,
  facing = "front",
}: PushupCameraViewProps) {
  const webViewRef = useRef<WebView>(null);

  const facingMode = facing === "front" ? "user" : "environment";

  const htmlContent = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Pushup Detector</title>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js" crossorigin="anonymous"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body, html { width: 100%; height: 100%; overflow: hidden; background: #000; }
    #container { position: relative; width: 100vw; height: 100vh; display: flex; justify-content: center; align-items: center; }
    video { position: absolute; width: 100%; height: 100%; object-fit: cover; transform: ${facing === "front" ? "scaleX(-1)" : "none"}; }
    canvas { position: absolute; width: 100%; height: 100%; object-fit: cover; transform: ${facing === "front" ? "scaleX(-1)" : "none"}; }
    #status {
      position: absolute;
      top: 15px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.65);
      color: #00ffcc;
      padding: 6px 14px;
      border-radius: 12px;
      font-family: sans-serif;
      font-size: 13px;
      z-index: 10;
      pointer-events: none;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <div id="container">
    <video id="webcam" playsinline autoplay muted></video>
    <canvas id="output"></canvas>
    <div id="status">Iniciando cámara...</div>
  </div>

  <script>
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('output');
    const ctx = canvas.getContext('2d');
    const statusEl = document.getElementById('status');

    let count = 0;
    let stage = 'READY'; // 'READY' | 'DOWN' | 'UP'
    let lastAngle = 180;

    function sendToApp(payload) {
      const msg = JSON.stringify(payload);
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent) {
        window.parent.postMessage(msg, '*');
      }
    }

    function calculateAngle(a, b, c) {
      const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
      let angle = Math.abs((radians * 180.0) / Math.PI);
      if (angle > 180.0) {
        angle = 360 - angle;
      }
      return angle;
    }

    function onResults(results) {
      canvas.width = video.videoWidth || window.innerWidth;
      canvas.height = video.videoHeight || window.innerHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!results.poseLandmarks) {
        statusEl.innerText = 'Buscando cuerpo...';
        return;
      }

      statusEl.innerText = 'Cuerpo detectado';
      const lm = results.poseLandmarks;

      const leftConfidence = (lm[11].visibility || 0) + (lm[13].visibility || 0) + (lm[15].visibility || 0);
      const rightConfidence = (lm[12].visibility || 0) + (lm[14].visibility || 0) + (lm[16].visibility || 0);

      const useLeft = leftConfidence >= rightConfidence;
      const shoulder = useLeft ? lm[11] : lm[12];
      const elbow = useLeft ? lm[13] : lm[14];
      const wrist = useLeft ? lm[15] : lm[16];

      drawSkeleton(lm);

      if (shoulder && elbow && wrist && (shoulder.visibility || 0) > 0.35 && (elbow.visibility || 0) > 0.35 && (wrist.visibility || 0) > 0.35) {
        const elbowAngle = calculateAngle(shoulder, elbow, wrist);
        lastAngle = elbowAngle;

        let feedback = "Continúa el movimiento";

        if (elbowAngle > 150) {
          if (stage === 'DOWN') {
            count += 1;
            stage = 'UP';
            feedback = '¡Excelente! +1 Flexión';
            highlightSuccess();
          } else if (stage === 'READY') {
            stage = 'UP';
            feedback = '¡Posición lista! Baja el cuerpo';
          }
        }

        if (elbowAngle <= 90) {
          if (stage === 'UP' || stage === 'READY') {
            stage = 'DOWN';
            feedback = '¡Bien abajo! Ahora empuja hacia arriba';
          }
        } else if (elbowAngle > 90 && elbowAngle < 140 && stage === 'UP') {
          feedback = 'Baja un poco más';
        }

        sendToApp({
          type: 'PUSHUP_UPDATE',
          count: count,
          stage: stage,
          angle: elbowAngle,
          feedback: feedback
        });

        drawAngleIndicator(elbow, elbowAngle, stage);
      }
    }

    function drawSkeleton(lm) {
      const connections = [
        [11, 13], [13, 15],
        [12, 14], [14, 16],
        [11, 12],
        [11, 23], [12, 24],
        [23, 24],
        [23, 25], [25, 27],
        [24, 26], [26, 28]
      ];

      ctx.lineWidth = 4;
      ctx.strokeStyle = stage === 'DOWN' ? '#00ff66' : '#00e5ff';

      connections.forEach(([i, j]) => {
        const p1 = lm[i];
        const p2 = lm[j];
        if (p1 && p2 && (p1.visibility || 0) > 0.35 && (p2.visibility || 0) > 0.35) {
          ctx.beginPath();
          ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
          ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
          ctx.stroke();
        }
      });

      [11, 12, 13, 14, 15, 16, 23, 24].forEach(i => {
        const p = lm[i];
        if (p && (p.visibility || 0) > 0.35) {
          ctx.beginPath();
          ctx.arc(p.x * canvas.width, p.y * canvas.height, 6, 0, 2 * Math.PI);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = '#ff0055';
          ctx.stroke();
        }
      });
    }

    function drawAngleIndicator(elbow, angle, currentStage) {
      const x = elbow.x * canvas.width;
      const y = elbow.y * canvas.height;

      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = currentStage === 'DOWN' ? '#00ff66' : '#ffff00';
      ctx.fillText(Math.round(angle) + '°', x + 12, y - 10);
    }

    function highlightSuccess() {
      ctx.fillStyle = 'rgba(0, 255, 100, 0.25)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    async function initPoseAndCamera() {
      try {
        if (!navigator.mediaDevices) {
          navigator.mediaDevices = {};
        }
        if (!navigator.mediaDevices.getUserMedia) {
          const legacyGUM = navigator.webkitGetUserMedia || navigator.mozGetUserMedia || navigator.msGetUserMedia;
          if (legacyGUM) {
            navigator.mediaDevices.getUserMedia = function(c) {
              return new Promise((res, rej) => legacyGUM.call(navigator, c, res, rej));
            };
          }
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('navigator.mediaDevices.getUserMedia no soportado');
        }

        statusEl.innerText = 'Cargando modelo de postura...';

        const pose = new Pose({
          locateFile: (file) => \`https://cdn.jsdelivr.net/npm/@mediapipe/pose/\${file}\`
        });

        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        pose.onResults(onResults);

        const constraints = {
          video: {
            facingMode: '${facingMode}',
            width: { ideal: 640 },
            height: { ideal: 480 }
          },
          audio: false
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        await video.play();

        statusEl.innerText = 'Cámara lista. Ubica tu cuerpo';

        let isProcessing = false;
        async function renderFrame() {
          if (video.readyState >= 2 && !isProcessing) {
            isProcessing = true;
            try {
              await pose.send({ image: video });
            } catch(e) {
              // frame drop ignorado
            }
            isProcessing = false;
          }
          requestAnimationFrame(renderFrame);
        }

        requestAnimationFrame(renderFrame);
      } catch (err) {
        statusEl.innerText = 'Error: ' + err.message;
        sendToApp({ type: 'PUSHUP_ERROR', error: err.message });
      }
    }

    initPoseAndCamera();
  </script>
</body>
</html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html: htmlContent, baseUrl: "https://localhost" }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        mediaCapturePermissionGrantType="grant"
        onMessage={(event) => {
          onMessage(event.nativeEvent.data);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  webview: {
    flex: 1,
    backgroundColor: "#000",
  },
});
