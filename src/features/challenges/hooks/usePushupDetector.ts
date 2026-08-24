import { useState, useCallback } from "react";

export type PushupStage = "UP" | "DOWN" | "READY";

export interface PushupData {
  count: number;
  stage: PushupStage;
  angle: number;
  feedback: string;
}

export function usePushupDetector() {
  const [count, setCount] = useState<number>(0);
  const [stage, setStage] = useState<PushupStage>("READY");
  const [angle, setAngle] = useState<number>(180);
  const [feedback, setFeedback] = useState<string>("Ubícate frente a la cámara");

  const handleMessage = useCallback((eventData: string) => {
    try {
      const data = JSON.parse(eventData);
      if (data.type === "PUSHUP_UPDATE") {
        if (typeof data.count === "number") setCount(data.count);
        if (data.stage) setStage(data.stage);
        if (typeof data.angle === "number") setAngle(Math.round(data.angle));
        if (data.feedback) setFeedback(data.feedback);
      }
    } catch {
      // Ignorar mensajes no JSON
    }
  }, []);

  const resetCount = useCallback(() => {
    setCount(0);
    setStage("READY");
    setAngle(180);
    setFeedback("Listo para empezar");
  }, []);

  return {
    count,
    stage,
    angle,
    feedback,
    handleMessage,
    resetCount,
  };
}
