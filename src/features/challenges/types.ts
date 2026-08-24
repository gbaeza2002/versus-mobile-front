export interface Challenge {
  id: string;
  title: string;
  description: string;
  icon?: string;
  type: "pushup" | "squat" | "plank" | "other";
}

export interface ChallengeCardProps {
  title?: string;
  description?: string;
  icon?: string;
  onPress?: () => void;
}
