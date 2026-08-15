export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      ai_questions: {
        Row: {
          answered: boolean;
          created_at: string;
          id: string;
          question: string;
          user_id: string | null;
        };
        Insert: {
          answered?: boolean;
          created_at?: string;
          id?: string;
          question: string;
          user_id?: string | null;
        };
        Update: {
          answered?: boolean;
          created_at?: string;
          id?: string;
          question?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      accommodation_listings: {
        Row: {
          address: string;
          agency_fee_eur: number | null;
          amenities: string[];
          caf_eligible: boolean;
          domicile_provided: boolean;
          contact_email: string | null;
          contact_name: string | null;
          created_at: string;
          description: string;
          id: string;
          image_urls: string[];
          is_active: boolean;
          minimum_stay_months: number;
          price_eur: number;
          region: string;
          title: string;
          updated_at: string;
          visale_accepted: boolean;
          website_url: string | null;
          city: string;
        };
        Insert: {
          address: string;
          agency_fee_eur?: number | null;
          amenities?: string[];
          caf_eligible?: boolean;
          domicile_provided?: boolean;
          contact_email?: string | null;
          contact_name?: string | null;
          created_at?: string;
          description: string;
          id?: string;
          image_urls?: string[];
          is_active?: boolean;
          minimum_stay_months?: number;
          price_eur: number;
          region: string;
          title: string;
          updated_at?: string;
          visale_accepted?: boolean;
          website_url?: string | null;
          city: string;
        };
        Update: {
          address?: string;
          agency_fee_eur?: number | null;
          amenities?: string[];
          caf_eligible?: boolean;
          domicile_provided?: boolean;
          contact_email?: string | null;
          contact_name?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          image_urls?: string[];
          is_active?: boolean;
          minimum_stay_months?: number;
          price_eur?: number;
          region?: string;
          title?: string;
          updated_at?: string;
          visale_accepted?: boolean;
          website_url?: string | null;
          city?: string;
        };
        Relationships: [];
      };
      marketplace_listings: {
        Row: {
          admin_notes: string | null;
          availability_status: string;
          agency_fee_eur: number | null;
          approved: boolean;
          caf_eligible: boolean;
          category: string;
          city: string;
          condition: string | null;
          created_at: string;
          description: string;
          domicile_provided: boolean;
          id: string;
          images: string[];
          is_active: boolean;
          is_housing: boolean;
          boost_expires_at: string | null;
          boost_level: string;
          boost_note: string | null;
          boost_requested_at: string | null;
          listing_type: string;
          minimum_stay_months: number | null;
          price_eur: number;
          region: string | null;
          seller_id: string;
          title: string;
          title_fr: string | null;
          updated_at: string;
          visale_accepted: boolean;
          description_fr: string | null;
          view_count: number;
        };
        Insert: {
          admin_notes?: string | null;
          availability_status?: string;
          agency_fee_eur?: number | null;
          approved?: boolean;
          caf_eligible?: boolean;
          category: string;
          city: string;
          condition?: string | null;
          created_at?: string;
          description: string;
          domicile_provided?: boolean;
          id?: string;
          images?: string[];
          is_active?: boolean;
          is_housing?: boolean;
          boost_expires_at?: string | null;
          boost_level?: string;
          boost_note?: string | null;
          boost_requested_at?: string | null;
          listing_type: string;
          minimum_stay_months?: number | null;
          price_eur: number;
          region?: string | null;
          seller_id: string;
          title: string;
          title_fr?: string | null;
          updated_at?: string;
          visale_accepted?: boolean;
          description_fr?: string | null;
          view_count?: number;
        };
        Update: {
          admin_notes?: string | null;
          availability_status?: string;
          agency_fee_eur?: number | null;
          approved?: boolean;
          caf_eligible?: boolean;
          category?: string;
          city?: string;
          condition?: string | null;
          created_at?: string;
          description?: string;
          domicile_provided?: boolean;
          id?: string;
          images?: string[];
          is_active?: boolean;
          is_housing?: boolean;
          boost_expires_at?: string | null;
          boost_level?: string;
          boost_note?: string | null;
          boost_requested_at?: string | null;
          listing_type?: string;
          minimum_stay_months?: number | null;
          price_eur?: number;
          region?: string | null;
          seller_id?: string;
          title?: string;
          title_fr?: string | null;
          updated_at?: string;
          visale_accepted?: boolean;
          description_fr?: string | null;
          view_count?: number;
        };
        Relationships: [];
      };
      marketplace_favorites: {
        Row: { user_id: string; listing_id: string; created_at: string };
        Insert: { user_id: string; listing_id: string; created_at?: string };
        Update: { user_id?: string; listing_id?: string; created_at?: string };
        Relationships: [];
      };
      marketplace_boost_requests: {
        Row: {
          admin_id: string | null;
          admin_note: string | null;
          applied_fee_eur: number | null;
          applied_package: string | null;
          budget_eur: number;
          created_at: string;
          ends_at: string | null;
          id: string;
          listing_id: string;
          package_key: string;
          request_note: string | null;
          seller_id: string;
          starts_at: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          admin_id?: string | null;
          admin_note?: string | null;
          applied_fee_eur?: number | null;
          applied_package?: string | null;
          budget_eur: number;
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          listing_id: string;
          package_key?: string;
          request_note?: string | null;
          seller_id: string;
          starts_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          admin_id?: string | null;
          admin_note?: string | null;
          applied_fee_eur?: number | null;
          applied_package?: string | null;
          budget_eur?: number;
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          listing_id?: string;
          package_key?: string;
          request_note?: string | null;
          seller_id?: string;
          starts_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      marketplace_saved_searches: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          query: string;
          listing_type: string;
          city: string | null;
          min_price_eur: number | null;
          max_price_eur: number | null;
          filters: Json;
          alerts_enabled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          query?: string;
          listing_type?: string;
          city?: string | null;
          min_price_eur?: number | null;
          max_price_eur?: number | null;
          filters?: Json;
          alerts_enabled?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          query?: string;
          listing_type?: string;
          city?: string | null;
          min_price_eur?: number | null;
          max_price_eur?: number | null;
          filters?: Json;
          alerts_enabled?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      marketplace_offers: {
        Row: {
          id: string;
          listing_id: string;
          buyer_id: string;
          seller_id: string;
          amount_eur: number;
          message: string | null;
          status: string;
          counter_amount_eur: number | null;
          expires_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          buyer_id: string;
          seller_id: string;
          amount_eur: number;
          message?: string | null;
          status?: string;
          counter_amount_eur?: number | null;
          expires_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          listing_id?: string;
          buyer_id?: string;
          seller_id?: string;
          amount_eur?: number;
          message?: string | null;
          status?: string;
          counter_amount_eur?: number | null;
          expires_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      marketplace_notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          link: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          link?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string | null;
          link?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      student_deadlines: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          category: string;
          due_date: string;
          notes: string | null;
          completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          category?: string;
          due_date: string;
          notes?: string | null;
          completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          category?: string;
          due_date?: string;
          notes?: string | null;
          completed?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      guidance_cases: {
        Row: {
          id: string;
          user_id: string;
          subject: string;
          category: string;
          details: string;
          status: string;
          admin_response: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject: string;
          category?: string;
          details: string;
          status?: string;
          admin_response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          subject?: string;
          category?: string;
          details?: string;
          status?: string;
          admin_response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      marketplace_messages: {
        Row: {
          body: string;
          created_at: string;
          hidden: boolean;
          id: string;
          listing_id: string;
          read_at: string | null;
          recipient_id: string;
          sender_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          hidden?: boolean;
          id?: string;
          listing_id: string;
          read_at?: string | null;
          recipient_id: string;
          sender_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          hidden?: boolean;
          id?: string;
          listing_id?: string;
          read_at?: string | null;
          recipient_id?: string;
          sender_id?: string;
        };
        Relationships: [];
      };
      marketplace_profiles: {
        Row: {
          admin_notes: string | null;
          banned: boolean;
          bio: string | null;
          created_at: string;
          display_name: string;
          phone: string | null;
          updated_at: string;
          user_id: string;
          verified: boolean;
          verification_status: string;
        };
        Insert: {
          admin_notes?: string | null;
          banned?: boolean;
          bio?: string | null;
          created_at?: string;
          display_name: string;
          phone?: string | null;
          updated_at?: string;
          user_id: string;
          verified?: boolean;
          verification_status?: string;
        };
        Update: {
          admin_notes?: string | null;
          banned?: boolean;
          bio?: string | null;
          created_at?: string;
          display_name?: string;
          phone?: string | null;
          updated_at?: string;
          user_id?: string;
          verified?: boolean;
          verification_status?: string;
        };
        Relationships: [];
      };
      marketplace_reports: {
        Row: {
          admin_notes: string | null;
          created_at: string;
          details: string | null;
          id: string;
          listing_id: string | null;
          message_id: string | null;
          reason: string;
          reporter_id: string;
          status: string;
        };
        Insert: {
          admin_notes?: string | null;
          created_at?: string;
          details?: string | null;
          id?: string;
          listing_id?: string | null;
          message_id?: string | null;
          reason: string;
          reporter_id: string;
          status?: string;
        };
        Update: {
          admin_notes?: string | null;
          created_at?: string;
          details?: string | null;
          id?: string;
          listing_id?: string | null;
          message_id?: string | null;
          reason?: string;
          reporter_id?: string;
          status?: string;
        };
        Relationships: [];
      };
      marketplace_deals: {
        Row: {
          buyer_id: string | null;
          closed_at: string;
          created_at: string;
          deal_type: string;
          final_price_eur: number;
          id: string;
          listing_id: string;
          notes: string | null;
          seller_id: string;
          service_fee_eur: number;
          status: string;
        };
        Insert: {
          buyer_id?: string | null;
          closed_at?: string;
          created_at?: string;
          deal_type: string;
          final_price_eur: number;
          id?: string;
          listing_id: string;
          notes?: string | null;
          seller_id: string;
          service_fee_eur: number;
          status?: string;
        };
        Update: {
          buyer_id?: string | null;
          closed_at?: string;
          created_at?: string;
          deal_type?: string;
          final_price_eur?: number;
          id?: string;
          listing_id?: string;
          notes?: string | null;
          seller_id?: string;
          service_fee_eur?: number;
          status?: string;
        };
        Relationships: [];
      };
      auth_activity: {
        Row: {
          created_at: string;
          detail: string | null;
          email: string | null;
          event: string;
          id: string;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          detail?: string | null;
          email?: string | null;
          event: string;
          id?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          detail?: string | null;
          email?: string | null;
          event?: string;
          id?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      contact_requests: {
        Row: {
          admin_notes: string | null;
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          message: string;
          nationality: string | null;
          plan: string | null;
          status: string;
          topic: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          admin_notes?: string | null;
          created_at?: string;
          email: string;
          full_name: string;
          id?: string;
          message: string;
          nationality?: string | null;
          plan?: string | null;
          status?: string;
          topic?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          admin_notes?: string | null;
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          message?: string;
          nationality?: string | null;
          plan?: string | null;
          status?: string;
          topic?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      content_feedback: {
        Row: {
          comment: string | null;
          content_key: string;
          content_label: string | null;
          created_at: string;
          helpful: boolean;
          id: string;
          page_path: string | null;
          user_id: string | null;
        };
        Insert: {
          comment?: string | null;
          content_key: string;
          content_label?: string | null;
          created_at?: string;
          helpful: boolean;
          id?: string;
          page_path?: string | null;
          user_id?: string | null;
        };
        Update: {
          comment?: string | null;
          content_key?: string;
          content_label?: string | null;
          created_at?: string;
          helpful?: boolean;
          id?: string;
          page_path?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          source: string | null;
        };
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          source?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          source?: string | null;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          amount_cents: number;
          created_at: string;
          currency: string;
          email: string | null;
          id: string;
          metadata: Json;
          plan_name: string;
          plan_slug: string;
          provider: string;
          provider_reference: string | null;
          status: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          amount_cents?: number;
          created_at?: string;
          currency?: string;
          email?: string | null;
          id?: string;
          metadata?: Json;
          plan_name: string;
          plan_slug: string;
          provider?: string;
          provider_reference?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          amount_cents?: number;
          created_at?: string;
          currency?: string;
          email?: string | null;
          id?: string;
          metadata?: Json;
          plan_name?: string;
          plan_slug?: string;
          provider?: string;
          provider_reference?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string | null;
          full_name: string | null;
          id: string;
          nationality: string | null;
          study_level: string | null;
          target_city: string | null;
          target_intake: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          id: string;
          nationality?: string | null;
          study_level?: string | null;
          target_city?: string | null;
          target_intake?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          id?: string;
          nationality?: string | null;
          study_level?: string | null;
          target_city?: string | null;
          target_intake?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          category: string;
          created_at: string;
          description: string | null;
          key: string;
          label: string;
          sort_order: number;
          source_url: string | null;
          updated_at: string;
          value: string;
        };
        Insert: {
          category?: string;
          created_at?: string;
          description?: string | null;
          key: string;
          label: string;
          sort_order?: number;
          source_url?: string | null;
          updated_at?: string;
          value: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string | null;
          key?: string;
          label?: string;
          sort_order?: number;
          source_url?: string | null;
          updated_at?: string;
          value?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      user_tool_data: {
        Row: {
          created_at: string;
          data: Json;
          id: string;
          tool_key: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          data?: Json;
          id?: string;
          tool_key: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          data?: Json;
          id?: string;
          tool_key?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "member";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "member"],
    },
  },
} as const;
