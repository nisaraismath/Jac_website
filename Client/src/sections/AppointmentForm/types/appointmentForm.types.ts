export interface AppointmentFormData {
  name: string;
  phone: string;
  email: string;
  consent: boolean;
  need: string;
  location: string;
  message: string;
}

export type AppointmentField = keyof AppointmentFormData;

export interface AppointmentFormProps {
  initialService?: string;
  onNotify: (message: string) => void;
}
