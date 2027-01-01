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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean | null
          name: string
          password: string
          role: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_active?: boolean | null
          name: string
          password: string
          role?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean | null
          name?: string
          password?: string
          role?: string
        }
        Relationships: []
      }
      analytics: {
        Row: {
          created_at: string
          event_data: Json | null
          event_type: string
          id: string
          product_id: string | null
          vendor_id: string
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_type: string
          id?: string
          product_id?: string | null
          vendor_id: string
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_type?: string
          id?: string
          product_id?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "safe_vendor_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          type: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          recipient_id: string | null
          recipient_type: string
          title: string
          type: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          recipient_id?: string | null
          recipient_type: string
          title: string
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          recipient_id?: string | null
          recipient_type?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string | null
          id: string
          notes: string | null
          product_id: string
          quantity: number
          shipping_address: string
          status: string
          total_amount: number
          unit_price: number
          updated_at: string
          vendor_id: string
        }
        Insert: {
          created_at?: string
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          id?: string
          notes?: string | null
          product_id: string
          quantity: number
          shipping_address: string
          status?: string
          total_amount: number
          unit_price: number
          updated_at?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          quantity?: number
          shipping_address?: string
          status?: string
          total_amount?: number
          unit_price?: number
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "safe_vendor_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          order_id: string
          payment_date: string | null
          payment_method: string
          payment_status: string
          transaction_id: string | null
          updated_at: string
          vendor_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          order_id: string
          payment_date?: string | null
          payment_method?: string
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          vendor_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          order_id?: string
          payment_date?: string | null
          payment_method?: string
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_payments_order_id"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_payments_vendor_id"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "safe_vendor_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_payments_vendor_id"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          bulk_pricing_tiers: Json | null
          category: string
          color: string | null
          cost_per_unit: number
          created_at: string
          currency: string
          current_stock: number | null
          description: string | null
          dimensions: Json | null
          id: string
          material: string | null
          max_order_quantity: number | null
          max_stock_level: number | null
          min_order_quantity: number
          min_stock_level: number
          product_code: string
          product_images: Json | null
          product_name: string
          standard_price: number
          status: string
          sub_category: string | null
          unit_of_measure: string
          updated_at: string
          vendor_id: string
          views_count: number | null
          warehouse_location: string | null
          weight: number | null
        }
        Insert: {
          bulk_pricing_tiers?: Json | null
          category: string
          color?: string | null
          cost_per_unit: number
          created_at?: string
          currency?: string
          current_stock?: number | null
          description?: string | null
          dimensions?: Json | null
          id?: string
          material?: string | null
          max_order_quantity?: number | null
          max_stock_level?: number | null
          min_order_quantity: number
          min_stock_level: number
          product_code: string
          product_images?: Json | null
          product_name: string
          standard_price: number
          status?: string
          sub_category?: string | null
          unit_of_measure: string
          updated_at?: string
          vendor_id: string
          views_count?: number | null
          warehouse_location?: string | null
          weight?: number | null
        }
        Update: {
          bulk_pricing_tiers?: Json | null
          category?: string
          color?: string | null
          cost_per_unit?: number
          created_at?: string
          currency?: string
          current_stock?: number | null
          description?: string | null
          dimensions?: Json | null
          id?: string
          material?: string | null
          max_order_quantity?: number | null
          max_stock_level?: number | null
          min_order_quantity?: number
          min_stock_level?: number
          product_code?: string
          product_images?: Json | null
          product_name?: string
          standard_price?: number
          status?: string
          sub_category?: string | null
          unit_of_measure?: string
          updated_at?: string
          vendor_id?: string
          views_count?: number | null
          warehouse_location?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "safe_vendor_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_response: string | null
          created_at: string
          id: string
          message: string
          priority: string
          status: string
          subject: string
          updated_at: string
          vendor_id: string
        }
        Insert: {
          admin_response?: string | null
          created_at?: string
          id?: string
          message: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          id?: string
          message?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "safe_vendor_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          bank_details: Json | null
          business_license_url: string | null
          business_type: string
          city: string
          company_name: string
          company_website: string | null
          country: string
          created_at: string
          email: string
          head_office_address: string
          id: string
          incorporation_date: string
          legal_form: string
          legal_representative_name: string | null
          operational_addresses: Json | null
          password: string
          phone_number: string | null
          price: number | null
          product_name: string | null
          production_capacity: string | null
          representative_id_url: string | null
          social_media_profiles: Json | null
          status: string
          total_employees: number
          updated_at: string
        }
        Insert: {
          bank_details?: Json | null
          business_license_url?: string | null
          business_type?: string
          city: string
          company_name: string
          company_website?: string | null
          country: string
          created_at?: string
          email: string
          head_office_address: string
          id?: string
          incorporation_date: string
          legal_form?: string
          legal_representative_name?: string | null
          operational_addresses?: Json | null
          password: string
          phone_number?: string | null
          price?: number | null
          product_name?: string | null
          production_capacity?: string | null
          representative_id_url?: string | null
          social_media_profiles?: Json | null
          status?: string
          total_employees: number
          updated_at?: string
        }
        Update: {
          bank_details?: Json | null
          business_license_url?: string | null
          business_type?: string
          city?: string
          company_name?: string
          company_website?: string | null
          country?: string
          created_at?: string
          email?: string
          head_office_address?: string
          id?: string
          incorporation_date?: string
          legal_form?: string
          legal_representative_name?: string | null
          operational_addresses?: Json | null
          password?: string
          phone_number?: string | null
          price?: number | null
          product_name?: string | null
          production_capacity?: string | null
          representative_id_url?: string | null
          social_media_profiles?: Json | null
          status?: string
          total_employees?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      safe_vendor_view: {
        Row: {
          business_type: string | null
          city: string | null
          company_name: string | null
          country: string | null
          created_at: string | null
          id: string | null
          status: string | null
        }
        Insert: {
          business_type?: string | null
          city?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          id?: string | null
          status?: string | null
        }
        Update: {
          business_type?: string | null
          city?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          id?: string | null
          status?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_safe_vendor_info: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_type: string
          city: string
          company_name: string
          country: string
          created_at: string
          id: string
          status: string
        }[]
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
