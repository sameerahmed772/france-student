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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      accommodation_listings: {
        Row: {
          address: string
          agency_fee_eur: number | null
          amenities: string[]
          caf_eligible: boolean
          city: string
          contact_email: string | null
          contact_name: string | null
          created_at: string
          description: string
          domicile_provided: boolean
          id: string
          image_urls: string[]
          intake: string
          is_active: boolean
          minimum_stay_months: number
          price_eur: number
          region: string
          title: string
          updated_at: string
          visale_accepted: boolean
          website_url: string | null
        }
        Insert: {
          address: string
          agency_fee_eur?: number | null
          amenities?: string[]
          caf_eligible?: boolean
          city: string
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          description: string
          domicile_provided?: boolean
          id?: string
          image_urls?: string[]
          intake?: string
          is_active?: boolean
          minimum_stay_months?: number
          price_eur: number
          region: string
          title: string
          updated_at?: string
          visale_accepted?: boolean
          website_url?: string | null
        }
        Update: {
          address?: string
          agency_fee_eur?: number | null
          amenities?: string[]
          caf_eligible?: boolean
          city?: string
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          description?: string
          domicile_provided?: boolean
          id?: string
          image_urls?: string[]
          intake?: string
          is_active?: boolean
          minimum_stay_months?: number
          price_eur?: number
          region?: string
          title?: string
          updated_at?: string
          visale_accepted?: boolean
          website_url?: string | null
        }
        Relationships: []
      }
      ai_questions: {
        Row: {
          answered: boolean
          created_at: string
          id: string
          question: string
          user_id: string | null
        }
        Insert: {
          answered?: boolean
          created_at?: string
          id?: string
          question: string
          user_id?: string | null
        }
        Update: {
          answered?: boolean
          created_at?: string
          id?: string
          question?: string
          user_id?: string | null
        }
        Relationships: []
      }
      auth_activity: {
        Row: {
          created_at: string
          detail: string | null
          email: string | null
          event: string
          id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          detail?: string | null
          email?: string | null
          event: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          email?: string | null
          event?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      contact_requests: {
        Row: {
          admin_notes: string | null
          assigned_to: string | null
          attachments: Json | null
          bot_score: number | null
          consent_marketing: boolean
          consent_privacy: boolean
          created_at: string
          email: string
          escalation_reason: string | null
          full_name: string
          id: string
          is_escalated: boolean | null
          last_activity_at: string | null
          last_reminded_at: string | null
          message: string
          nationality: string | null
          plan: string | null
          priority: string | null
          sla_deadline: string | null
          status: string
          tags: string[] | null
          topic: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          assigned_to?: string | null
          attachments?: Json | null
          bot_score?: number | null
          consent_marketing?: boolean
          consent_privacy?: boolean
          created_at?: string
          email: string
          escalation_reason?: string | null
          full_name: string
          id?: string
          is_escalated?: boolean | null
          last_activity_at?: string | null
          last_reminded_at?: string | null
          message: string
          nationality?: string | null
          plan?: string | null
          priority?: string | null
          sla_deadline?: string | null
          status?: string
          tags?: string[] | null
          topic?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          assigned_to?: string | null
          attachments?: Json | null
          bot_score?: number | null
          consent_marketing?: boolean
          consent_privacy?: boolean
          created_at?: string
          email?: string
          escalation_reason?: string | null
          full_name?: string
          id?: string
          is_escalated?: boolean | null
          last_activity_at?: string | null
          last_reminded_at?: string | null
          message?: string
          nationality?: string | null
          plan?: string | null
          priority?: string | null
          sla_deadline?: string | null
          status?: string
          tags?: string[] | null
          topic?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      content_feedback: {
        Row: {
          comment: string | null
          content_key: string
          content_label: string | null
          created_at: string
          helpful: boolean
          id: string
          page_path: string | null
          user_id: string | null
        }
        Insert: {
          comment?: string | null
          content_key: string
          content_label?: string | null
          created_at?: string
          helpful: boolean
          id?: string
          page_path?: string | null
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          content_key?: string
          content_label?: string | null
          created_at?: string
          helpful?: boolean
          id?: string
          page_path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      guidance_cases: {
        Row: {
          admin_response: string | null
          category: string
          created_at: string
          details: string
          id: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_response?: string | null
          category?: string
          created_at?: string
          details: string
          id?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          category?: string
          created_at?: string
          details?: string
          id?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      internal_admin_notes: {
        Row: {
          admin_id: string | null
          created_at: string | null
          entity_id: string
          entity_type: string
          id: string
          note: string
          updated_at: string | null
        }
        Insert: {
          admin_id?: string | null
          created_at?: string | null
          entity_id: string
          entity_type: string
          id?: string
          note: string
          updated_at?: string | null
        }
        Update: {
          admin_id?: string | null
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          note?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      marketplace_boost_requests: {
        Row: {
          admin_id: string | null
          admin_note: string | null
          applied_fee_eur: number | null
          applied_package: string | null
          budget_eur: number
          created_at: string
          ends_at: string | null
          id: string
          listing_id: string
          package_key: string
          request_note: string | null
          seller_id: string
          starts_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_id?: string | null
          admin_note?: string | null
          applied_fee_eur?: number | null
          applied_package?: string | null
          budget_eur: number
          created_at?: string
          ends_at?: string | null
          id?: string
          listing_id: string
          package_key?: string
          request_note?: string | null
          seller_id: string
          starts_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_id?: string | null
          admin_note?: string | null
          applied_fee_eur?: number | null
          applied_package?: string | null
          budget_eur?: number
          created_at?: string
          ends_at?: string | null
          id?: string
          listing_id?: string
          package_key?: string
          request_note?: string | null
          seller_id?: string
          starts_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_boost_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_deals: {
        Row: {
          buyer_id: string | null
          closed_at: string
          created_at: string
          deal_type: string
          final_price_eur: number
          id: string
          listing_id: string
          notes: string | null
          seller_id: string
          service_fee_eur: number
          status: string
        }
        Insert: {
          buyer_id?: string | null
          closed_at?: string
          created_at?: string
          deal_type: string
          final_price_eur: number
          id?: string
          listing_id: string
          notes?: string | null
          seller_id: string
          service_fee_eur: number
          status?: string
        }
        Update: {
          buyer_id?: string | null
          closed_at?: string
          created_at?: string
          deal_type?: string
          final_price_eur?: number
          id?: string
          listing_id?: string
          notes?: string | null
          seller_id?: string
          service_fee_eur?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_deals_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_digest_runs: {
        Row: {
          created_at: string
          error: string | null
          id: string
          status: string
          total_matches: number
          total_recipients: number
          total_searches: number
          window_end: string
          window_start: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          status?: string
          total_matches?: number
          total_recipients?: number
          total_searches?: number
          window_end: string
          window_start: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          status?: string
          total_matches?: number
          total_recipients?: number
          total_searches?: number
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      marketplace_favorites: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_listings: {
        Row: {
          admin_notes: string | null
          agency_fee_eur: number | null
          approved: boolean
          availability_status: string
          boost_expires_at: string | null
          boost_level: string
          boost_note: string | null
          boost_requested_at: string | null
          caf_eligible: boolean
          category: string
          city: string
          condition: string | null
          created_at: string
          description: string
          description_fr: string | null
          domicile_provided: boolean
          id: string
          images: string[]
          is_active: boolean
          is_housing: boolean
          listing_type: string
          minimum_stay_months: number | null
          price_eur: number
          region: string | null
          seller_id: string
          title: string
          title_fr: string | null
          updated_at: string
          view_count: number
          visale_accepted: boolean
        }
        Insert: {
          admin_notes?: string | null
          agency_fee_eur?: number | null
          approved?: boolean
          availability_status?: string
          boost_expires_at?: string | null
          boost_level?: string
          boost_note?: string | null
          boost_requested_at?: string | null
          caf_eligible?: boolean
          category: string
          city: string
          condition?: string | null
          created_at?: string
          description: string
          description_fr?: string | null
          domicile_provided?: boolean
          id?: string
          images?: string[]
          is_active?: boolean
          is_housing?: boolean
          listing_type: string
          minimum_stay_months?: number | null
          price_eur: number
          region?: string | null
          seller_id: string
          title: string
          title_fr?: string | null
          updated_at?: string
          view_count?: number
          visale_accepted?: boolean
        }
        Update: {
          admin_notes?: string | null
          agency_fee_eur?: number | null
          approved?: boolean
          availability_status?: string
          boost_expires_at?: string | null
          boost_level?: string
          boost_note?: string | null
          boost_requested_at?: string | null
          caf_eligible?: boolean
          category?: string
          city?: string
          condition?: string | null
          created_at?: string
          description?: string
          description_fr?: string | null
          domicile_provided?: boolean
          id?: string
          images?: string[]
          is_active?: boolean
          is_housing?: boolean
          listing_type?: string
          minimum_stay_months?: number | null
          price_eur?: number
          region?: string | null
          seller_id?: string
          title?: string
          title_fr?: string | null
          updated_at?: string
          view_count?: number
          visale_accepted?: boolean
        }
        Relationships: []
      }
      marketplace_messages: {
        Row: {
          body: string
          created_at: string
          hidden: boolean
          id: string
          listing_id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        Insert: {
          body: string
          created_at?: string
          hidden?: boolean
          id?: string
          listing_id: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          hidden?: boolean
          id?: string
          listing_id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      marketplace_offers: {
        Row: {
          amount_eur: number
          buyer_id: string
          counter_amount_eur: number | null
          created_at: string
          expires_at: string
          id: string
          listing_id: string
          message: string | null
          seller_id: string
          status: string
          updated_at: string
        }
        Insert: {
          amount_eur: number
          buyer_id: string
          counter_amount_eur?: number | null
          created_at?: string
          expires_at?: string
          id?: string
          listing_id: string
          message?: string | null
          seller_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_eur?: number
          buyer_id?: string
          counter_amount_eur?: number | null
          created_at?: string
          expires_at?: string
          id?: string
          listing_id?: string
          message?: string | null
          seller_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_offers_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_profiles: {
        Row: {
          admin_notes: string | null
          banned: boolean
          bio: string | null
          created_at: string
          display_name: string
          phone: string | null
          updated_at: string
          user_id: string
          verification_status: string
          verified: boolean
        }
        Insert: {
          admin_notes?: string | null
          banned?: boolean
          bio?: string | null
          created_at?: string
          display_name: string
          phone?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string
          verified?: boolean
        }
        Update: {
          admin_notes?: string | null
          banned?: boolean
          bio?: string | null
          created_at?: string
          display_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string
          verified?: boolean
        }
        Relationships: []
      }
      marketplace_reports: {
        Row: {
          admin_notes: string | null
          created_at: string
          details: string | null
          id: string
          listing_id: string | null
          message_id: string | null
          reason: string
          reporter_id: string
          status: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          listing_id?: string | null
          message_id?: string | null
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          listing_id?: string | null
          message_id?: string | null
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_reports_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "marketplace_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_saved_searches: {
        Row: {
          alerts_enabled: boolean
          city: string | null
          created_at: string
          filters: Json
          id: string
          listing_type: string
          max_price_eur: number | null
          min_price_eur: number | null
          name: string
          query: string
          user_id: string
        }
        Insert: {
          alerts_enabled?: boolean
          city?: string | null
          created_at?: string
          filters?: Json
          id?: string
          listing_type?: string
          max_price_eur?: number | null
          min_price_eur?: number | null
          name: string
          query?: string
          user_id: string
        }
        Update: {
          alerts_enabled?: boolean
          city?: string | null
          created_at?: string
          filters?: Json
          id?: string
          listing_type?: string
          max_price_eur?: number | null
          min_price_eur?: number | null
          name?: string
          query?: string
          user_id?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          email: string | null
          id: string
          metadata: Json
          plan_name: string
          plan_slug: string
          provider: string
          provider_reference: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount_cents?: number
          created_at?: string
          currency?: string
          email?: string | null
          id?: string
          metadata?: Json
          plan_name: string
          plan_slug: string
          provider?: string
          provider_reference?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          email?: string | null
          id?: string
          metadata?: Json
          plan_name?: string
          plan_slug?: string
          provider?: string
          provider_reference?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          nationality: string | null
          study_level: string | null
          target_city: string | null
          target_intake: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          nationality?: string | null
          study_level?: string | null
          target_city?: string | null
          target_intake?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          nationality?: string | null
          study_level?: string | null
          target_city?: string | null
          target_intake?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      request_timeline: {
        Row: {
          action_type: string
          actor_id: string
          created_at: string
          description: string
          id: string
          request_id: string
        }
        Insert: {
          action_type: string
          actor_id: string
          created_at?: string
          description: string
          id?: string
          request_id: string
        }
        Update: {
          action_type?: string
          actor_id?: string
          created_at?: string
          description?: string
          id?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_timeline_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "contact_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      room_viewing_requests: {
        Row: {
          admin_notes: string | null
          alternate_date: string | null
          created_at: string
          id: string
          listing_id: string | null
          notes: string | null
          preferred_date: string | null
          request_number: number
          room_reference: string
          service_fee_eur: number | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          alternate_date?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          notes?: string | null
          preferred_date?: string | null
          request_number?: number
          room_reference: string
          service_fee_eur?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          alternate_date?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          notes?: string | null
          preferred_date?: string | null
          request_number?: number
          room_reference?: string
          service_fee_eur?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_viewing_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "accommodation_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          category: string
          created_at: string
          description: string | null
          key: string
          label: string
          sort_order: number
          source_url: string | null
          updated_at: string
          value: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          key: string
          label: string
          sort_order?: number
          source_url?: string | null
          updated_at?: string
          value: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          key?: string
          label?: string
          sort_order?: number
          source_url?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      sla_configs: {
        Row: {
          created_at: string | null
          id: string
          priority: string
          response_time_hours: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          priority: string
          response_time_hours: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          priority?: string
          response_time_hours?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      student_deadlines: {
        Row: {
          category: string
          completed: boolean
          created_at: string
          due_date: string
          id: string
          notes: string | null
          title: string
          user_id: string
        }
        Insert: {
          category?: string
          completed?: boolean
          created_at?: string
          due_date: string
          id?: string
          notes?: string | null
          title: string
          user_id: string
        }
        Update: {
          category?: string
          completed?: boolean
          created_at?: string
          due_date?: string
          id?: string
          notes?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          ticket_id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          ticket_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          category: string
          created_at: string
          id: string
          last_message_at: string
          priority: string
          status: string
          subject: string
          ticket_number: number
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          created_at?: string
          id?: string
          last_message_at?: string
          priority?: string
          status?: string
          subject: string
          ticket_number?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          last_message_at?: string
          priority?: string
          status?: string
          subject?: string
          ticket_number?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_tool_data: {
        Row: {
          created_at: string
          data: Json
          id: string
          tool_key: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json
          id?: string
          tool_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json
          id?: string
          tool_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_support_ticket: {
        Args: {
          initial_body: string
          ticket_category: string
          ticket_priority: string
          ticket_subject: string
        }
        Returns: {
          category: string
          created_at: string
          id: string
          last_message_at: string
          priority: string
          status: string
          subject: string
          ticket_number: number
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "support_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      marketplace_contact_text: {
        Args: { text_value: string }
        Returns: boolean
      }
      marketplace_is_admin: { Args: never; Returns: boolean }
      record_marketplace_listing_view: {
        Args: { target_listing_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "member"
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
    Enums: {
      app_role: ["admin", "member"],
    },
  },
} as const
