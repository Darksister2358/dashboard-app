export interface Database {
  public: {
    Tables: {
      items: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          data: Record<string, unknown> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string; // optional for auto-generated UUID
          owner_id: string;
          title: string;
          data?: Record<string, unknown> | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          title?: string;
          data?: Record<string, unknown> | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
