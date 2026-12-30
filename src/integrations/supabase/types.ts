export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          event_time: string
          file_name: string
          id: string
          investigation_id: string
          service: string
          source: string
          source_line: number
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          event_time?: string
          file_name: string
          id?: string
          investigation_id: string
          service: string
          source: string
          source_line: number
        }
        Update: {
          action?: string
          created_at?: string
          event_time?: string
          file_name?: string
          id?: string
          investigation_id?: string
          service?: string
          source?: string
          source_line?: number
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_investigation_id_fkey"
            columns: ["investigation_id"]
            isOneToOne: false
            referencedRelation: "investigations"
            referencedColumns: ["id"]
          },
        ]
      }
      cloud_accounts: {
        Row: {
          created_at: string
          device: string
          email: string
          id: string
          investigation_id: string
          last_sync: string
          service: string
          sync_folder: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string
          email: string
          id?: string
          investigation_id: string
          last_sync?: string
          service: string
          sync_folder?: string
        }
        Update: {
          created_at?: string
          device?: string
          email?: string
          id?: string
          investigation_id?: string
          last_sync?: string
          service?: string
          sync_folder?: string
        }
        Relationships: [
          {
            foreignKeyName: "cloud_accounts_investigation_id_fkey"
            columns: ["investigation_id"]
            isOneToOne: false
            referencedRelation: "investigations"
            referencedColumns: ["id"]
          },
        ]
      }
      findings: {
        Row: {
          created_at: string
          file_name: string
          id: string
          investigation_id: string
          last_seen: string
          service: string
          size: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          investigation_id: string
          last_seen?: string
          service: string
          size?: string
          status: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          investigation_id?: string
          last_seen?: string
          service?: string
          size?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "findings_investigation_id_fkey"
            columns: ["investigation_id"]
            isOneToOne: false
            referencedRelation: "investigations"
            referencedColumns: ["id"]
          },
        ]
      }
      investigations: {
        Row: {
          case_number: number
          created_at: string
          description: string
          id: string
          is_sample: boolean
          last_hash: string
          name: string
          report_generated_at: string | null
          report_text: string
          sample_artefacts: NonNullable<Json>
          sources: string[]
          status: string
          updated_at: string
          warnings: string[]
          workspace_key_hash: string | null
        }
        ComputedFields: never
        Insert: {
          case_number?: number
          created_at?: string
          description?: string
          id?: string
          is_sample?: boolean
          last_hash?: string
          name?: string
          report_generated_at?: string | null
          report_text?: string
          sample_artefacts?: NonNullable<Json>
          sources?: string[]
          status?: string
          updated_at?: string
          warnings?: string[]
          workspace_key_hash?: string | null
        }
        Update: {
          case_number?: number
          created_at?: string
          description?: string
          id?: string
          is_sample?: boolean
          last_hash?: string
          name?: string
          report_generated_at?: string | null
          report_text?: string
          sample_artefacts?: NonNullable<Json>
          sources?: string[]
          status?: string
          updated_at?: string
          warnings?: string[]
          workspace_key_hash?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cloudtrace_clear_evidence: {
        Args: { p_id: string; p_workspace: string }
        Returns: undefined
      }
      cloudtrace_copy_sample: {
        Args: { p_id: string; p_workspace: string }
        Returns: string
      }
      cloudtrace_save_evidence: {
        Args: {
          p_evidence: Json
          p_hash: string
          p_id: string
          p_workspace: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
