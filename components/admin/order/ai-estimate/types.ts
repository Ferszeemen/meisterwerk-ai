export type ApiResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  reason?: string;
  runId?: string;
};

export type Notice = {
  type: "success" | "error" | "warning";
  text: string;
  reason?: string;
};

export type AiEstimateCardProps = {
  orderId: string;
};

export type AiStartConfirmModalProps = {
  isSubmitting: boolean;
  onStart: (sendEmail: boolean) => Promise<void>;
  onClose: () => void;
};

export type AiLimitsModalProps = {
  onClose: () => void;
};
