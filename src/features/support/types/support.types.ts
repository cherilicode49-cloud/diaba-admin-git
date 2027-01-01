export type TicketPriority = "Normal" | "Low" | "Medium" | "High" | "normal" | "low" | "medium" | "high";
export type RoomStatusTab = "all" | "open" | "unread" | "resolved" | "active";
export type TicketStatus = RoomStatusTab;
export type SenderRole = "admin" | "agent" | "user";

export interface ChatMessage {
  id: string | number;
  room: string | number;
  sender: SenderRole | string;
  send_by?: string;
  message?: string;
  file?: string | null;
  file_type?: string | null;
  created_at?: string;
  send_time?: string;
  create_at?: string;
  status?: "sent" | "delivered" | "seen" | string;
  client_msg_id?: string;
  message_type?: "text" | "audio" | "image" | "file" | string;
  is_deleted?: boolean;
  preview_url?: string;
  agent_name?: string;
  agent_type?: string;
  product_id?: string | number | null;
}

export interface ChatRoom {
  id: number;
  user: number | null;
  admin?: number | null;
  room: string | number | null;
  created_at?: string;
  user_name?: string;
  user_email?: string | null;
  user_country_code?: string | null;
  user_mobile_number?: string | null;
  user_phone?: string;
  is_online?: boolean;
  unseen_count?: number;
  last_message?: string;
  last_message_detail?: {
    message: string;
    send_by?: string;
    is_deleted?: boolean;
  };
  last_message_send_date?: string | string[];
  last_message_type?: "text" | "audio" | "photo" | "dbImg" | "file" | string;
  is_resolved?: boolean | string | number;
  priority?: TicketPriority | string;
  note?: string | null;
  agent_detail?: {
    id: number;
    name?: string;
    email?: string;
    mobileNumber?: string;
    phone?: string;
    agent_type?: string;
  } | null;
}

export interface ChatAgentItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  status?: boolean;
}

export interface SendMessagePayload {
  room: string | number;
  sender: "admin" | "agent";
  message?: string;
  file?: string | null;
  file_type?: string | null;
  client_msg_id?: string;
  message_type?: "text" | "audio" | "image" | "file";
}

export interface DeleteMessagePayload {
  message_id: string | number;
  room: string | number;
  sender?: "admin" | "agent" | string;
  admin_id?: number | string;
  agent_id?: number | string;
}

export interface TypingPayload {
  room: string | number;
  user_id: number | string;
  is_typing: boolean;
}

export interface AssignAgentPayload {
  room: string | number;
  agent_id: number;
}

export interface UpdateRoomPayload {
  id?: number | string;
  room?: string | number;
  is_resolved?: boolean;
  priority?: TicketPriority;
  note?: string;
}
