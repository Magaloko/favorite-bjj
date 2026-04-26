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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      attendances: {
        Row: {
          checked_in_at: string
          checked_in_by: string | null
          gear_note: string | null
          id: string
          missing_gear: string[]
          profile_id: string
          session_id: string
        }
        Insert: {
          checked_in_at?: string
          checked_in_by?: string | null
          gear_note?: string | null
          id?: string
          missing_gear?: string[]
          profile_id: string
          session_id: string
        }
        Update: {
          checked_in_at?: string
          checked_in_by?: string | null
          gear_note?: string | null
          id?: string
          missing_gear?: string[]
          profile_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendances_checked_in_by_fkey"
            columns: ["checked_in_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendances_checked_in_by_fkey"
            columns: ["checked_in_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendances_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendances_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendances_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string | null
          created_at: string
          id: string
          meta: Json | null
          target_id: string | null
          target_name: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          id?: string
          meta?: Json | null
          target_id?: string | null
          target_name?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          id?: string
          meta?: Json | null
          target_id?: string | null
          target_name?: string | null
          target_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      badges: {
        Row: {
          code: string
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          rarity: string
          sort_order: number
          xp_reward: number
        }
        Insert: {
          code: string
          created_at?: string
          description: string
          icon?: string
          id?: string
          name: string
          rarity?: string
          sort_order?: number
          xp_reward?: number
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          rarity?: string
          sort_order?: number
          xp_reward?: number
        }
        Relationships: []
      }
      belt_ranks: {
        Row: {
          color_hex: string | null
          id: string
          min_sessions: number | null
          min_time_months: number | null
          name: string
          order: number
          stripes: number
        }
        Insert: {
          color_hex?: string | null
          id?: string
          min_sessions?: number | null
          min_time_months?: number | null
          name: string
          order: number
          stripes?: number
        }
        Update: {
          color_hex?: string | null
          id?: string
          min_sessions?: number | null
          min_time_months?: number | null
          name?: string
          order?: number
          stripes?: number
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          body: string
          category: string
          cover_image_url: string | null
          created_at: string
          excerpt: string
          featured: boolean
          id: string
          published: boolean
          published_at: string | null
          reading_time_min: number
          slug: string
          tags: string[]
          title: string
        }
        Insert: {
          body: string
          category: string
          cover_image_url?: string | null
          created_at?: string
          excerpt: string
          featured?: boolean
          id?: string
          published?: boolean
          published_at?: string | null
          reading_time_min?: number
          slug: string
          tags?: string[]
          title: string
        }
        Update: {
          body?: string
          category?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          featured?: boolean
          id?: string
          published?: boolean
          published_at?: string | null
          reading_time_min?: number
          slug?: string
          tags?: string[]
          title?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          booked_at: string
          id: string
          profile_id: string
          session_id: string
          status: string
          waitlist_position: number | null
        }
        Insert: {
          booked_at?: string
          id?: string
          profile_id: string
          session_id: string
          status?: string
          waitlist_position?: number | null
        }
        Update: {
          booked_at?: string
          id?: string
          profile_id?: string
          session_id?: string
          status?: string
          waitlist_position?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_link_codes: {
        Row: {
          code: string
          created_at: string
          expires_at: string
          profile_id: string
          used_at: string | null
          used_by_chat_id: number | null
        }
        Insert: {
          code: string
          created_at?: string
          expires_at?: string
          profile_id: string
          used_at?: string | null
          used_by_chat_id?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string
          profile_id?: string
          used_at?: string | null
          used_by_chat_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bot_link_codes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bot_link_codes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_users: {
        Row: {
          bot_role: string
          chat_id: number
          first_name: string | null
          linked_at: string
          profile_id: string
          telegram_username: string | null
        }
        Insert: {
          bot_role?: string
          chat_id: number
          first_name?: string | null
          linked_at?: string
          profile_id: string
          telegram_username?: string | null
        }
        Update: {
          bot_role?: string
          chat_id?: number
          first_name?: string | null
          linked_at?: string
          profile_id?: string
          telegram_username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bot_users_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bot_users_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcasts: {
        Row: {
          body: string
          channels: string[]
          created_at: string
          created_by: string | null
          email_failed: number
          email_sent: number
          id: string
          image_url: string | null
          message_type: string
          offer_discount_pct: number | null
          offer_expires_days: number | null
          recipient_count: number
          sent_at: string | null
          status: string
          subject: string
          target_group: string
          telegram_failed: number
          telegram_sent: number
          title: string
        }
        Insert: {
          body: string
          channels?: string[]
          created_at?: string
          created_by?: string | null
          email_failed?: number
          email_sent?: number
          id?: string
          image_url?: string | null
          message_type?: string
          offer_discount_pct?: number | null
          offer_expires_days?: number | null
          recipient_count?: number
          sent_at?: string | null
          status?: string
          subject: string
          target_group?: string
          telegram_failed?: number
          telegram_sent?: number
          title: string
        }
        Update: {
          body?: string
          channels?: string[]
          created_at?: string
          created_by?: string | null
          email_failed?: number
          email_sent?: number
          id?: string
          image_url?: string | null
          message_type?: string
          offer_discount_pct?: number | null
          offer_expires_days?: number | null
          recipient_count?: number
          sent_at?: string | null
          status?: string
          subject?: string
          target_group?: string
          telegram_failed?: number
          telegram_sent?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcasts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcasts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      class_sessions: {
        Row: {
          cancelled: boolean
          capacity: number
          class_type_id: string
          coach_id: string | null
          ends_at: string
          external_organizer_id: string | null
          id: string
          is_sparring: boolean
          location: string
          recurring_group_id: string | null
          starts_at: string
          status: string
        }
        Insert: {
          cancelled?: boolean
          capacity?: number
          class_type_id: string
          coach_id?: string | null
          ends_at: string
          external_organizer_id?: string | null
          id?: string
          is_sparring?: boolean
          location?: string
          recurring_group_id?: string | null
          starts_at: string
          status?: string
        }
        Update: {
          cancelled?: boolean
          capacity?: number
          class_type_id?: string
          coach_id?: string | null
          ends_at?: string
          external_organizer_id?: string | null
          id?: string
          is_sparring?: boolean
          location?: string
          recurring_group_id?: string | null
          starts_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_sessions_class_type_id_fkey"
            columns: ["class_type_id"]
            isOneToOne: false
            referencedRelation: "class_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_external_organizer_id_fkey"
            columns: ["external_organizer_id"]
            isOneToOne: false
            referencedRelation: "external_organizers"
            referencedColumns: ["id"]
          },
        ]
      }
      class_types: {
        Row: {
          benefits: Json
          description: string | null
          discipline: string
          gi: boolean
          id: string
          image_url: string | null
          level: string
          name: string
          sessions_per_week: number | null
          sort_order: number
          value_proposition: string | null
        }
        Insert: {
          benefits?: Json
          description?: string | null
          discipline?: string
          gi?: boolean
          id?: string
          image_url?: string | null
          level?: string
          name: string
          sessions_per_week?: number | null
          sort_order?: number
          value_proposition?: string | null
        }
        Update: {
          benefits?: Json
          description?: string | null
          discipline?: string
          gi?: boolean
          id?: string
          image_url?: string | null
          level?: string
          name?: string
          sessions_per_week?: number | null
          sort_order?: number
          value_proposition?: string | null
        }
        Relationships: []
      }
      coach_notes: {
        Row: {
          author_id: string | null
          content: string
          created_at: string
          id: string
          profile_id: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          content: string
          created_at?: string
          id?: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string
          id?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coach_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_notes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_notes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      coach_profiles: {
        Row: {
          achievements: string | null
          avatar_url: string | null
          belt_color_hex: string | null
          belt_name: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          display_order: number
          id: string
          is_pinned: boolean
          profile_id: string | null
          show_on_website: boolean
          specialization: string | null
        }
        Insert: {
          achievements?: string | null
          avatar_url?: string | null
          belt_color_hex?: string | null
          belt_name?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          display_order?: number
          id?: string
          is_pinned?: boolean
          profile_id?: string | null
          show_on_website?: boolean
          specialization?: string | null
        }
        Update: {
          achievements?: string | null
          avatar_url?: string | null
          belt_color_hex?: string | null
          belt_name?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          display_order?: number
          id?: string
          is_pinned?: boolean
          profile_id?: string | null
          show_on_website?: boolean
          specialization?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coach_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coach_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      competitions: {
        Row: {
          category: string | null
          created_at: string
          date: string
          id: string
          location: string | null
          name: string
          notes: string | null
          placement: string | null
          profile_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          date: string
          id?: string
          location?: string | null
          name: string
          notes?: string | null
          placement?: string | null
          profile_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          date?: string
          id?: string
          location?: string | null
          name?: string
          notes?: string | null
          placement?: string | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      curricula: {
        Row: {
          active: boolean
          age_group: string
          created_at: string
          created_by: string | null
          description: string | null
          duration_weeks: number
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          age_group?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_weeks?: number
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          age_group?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_weeks?: number
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "curricula_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curricula_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_sessions: {
        Row: {
          created_at: string
          drilling: string | null
          duration_minutes: number
          homework: string | null
          id: string
          objectives: string[]
          prerequisite_id: string | null
          session_number: number
          sparring_focus: string | null
          theme: string | null
          title: string
          track_id: string
          updated_at: string
          warmup: string | null
          week_number: number
        }
        Insert: {
          created_at?: string
          drilling?: string | null
          duration_minutes?: number
          homework?: string | null
          id?: string
          objectives?: string[]
          prerequisite_id?: string | null
          session_number: number
          sparring_focus?: string | null
          theme?: string | null
          title: string
          track_id: string
          updated_at?: string
          warmup?: string | null
          week_number: number
        }
        Update: {
          created_at?: string
          drilling?: string | null
          duration_minutes?: number
          homework?: string | null
          id?: string
          objectives?: string[]
          prerequisite_id?: string | null
          session_number?: number
          sparring_focus?: string | null
          theme?: string | null
          title?: string
          track_id?: string
          updated_at?: string
          warmup?: string | null
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_sessions_prerequisite_id_fkey"
            columns: ["prerequisite_id"]
            isOneToOne: false
            referencedRelation: "curriculum_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_sessions_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "curriculum_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_tracks: {
        Row: {
          class_type_id: string
          created_at: string
          curriculum_id: string
          id: string
          name: string
          sessions_per_week: number
          sort_order: number
        }
        Insert: {
          class_type_id: string
          created_at?: string
          curriculum_id: string
          id?: string
          name: string
          sessions_per_week?: number
          sort_order?: number
        }
        Update: {
          class_type_id?: string
          created_at?: string
          curriculum_id?: string
          id?: string
          name?: string
          sessions_per_week?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_tracks_class_type_id_fkey"
            columns: ["class_type_id"]
            isOneToOne: false
            referencedRelation: "class_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_tracks_curriculum_id_fkey"
            columns: ["curriculum_id"]
            isOneToOne: false
            referencedRelation: "curricula"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_modules: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          label: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          label: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          label?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      discount_code_uses: {
        Row: {
          code_id: string
          context: string | null
          email: string | null
          id: string
          profile_id: string | null
          used_at: string
        }
        Insert: {
          code_id: string
          context?: string | null
          email?: string | null
          id?: string
          profile_id?: string | null
          used_at?: string
        }
        Update: {
          code_id?: string
          context?: string | null
          email?: string | null
          id?: string
          profile_id?: string | null
          used_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "discount_code_uses_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_code_uses_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_code_uses_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_codes: {
        Row: {
          broadcast_id: string | null
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          max_uses: number | null
          profile_id: string | null
          recipient_email: string | null
          used_count: number
        }
        Insert: {
          broadcast_id?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          profile_id?: string | null
          recipient_email?: string | null
          used_count?: number
        }
        Update: {
          broadcast_id?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          profile_id?: string | null
          recipient_email?: string | null
          used_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "discount_codes_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "broadcasts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_codes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_codes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          content_url: string | null
          id: string
          profile_id: string
          signed_at: string | null
          type: string
        }
        Insert: {
          content_url?: string | null
          id?: string
          profile_id: string
          signed_at?: string | null
          type: string
        }
        Update: {
          content_url?: string | null
          id?: string
          profile_id?: string
          signed_at?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      external_organizers: {
        Row: {
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
        }
        Insert: {
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
        }
        Update: {
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
        }
        Relationships: []
      }
      gym_settings: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          cancellation_policy: string | null
          city: string | null
          contract_url: string | null
          country: string | null
          email: string | null
          enrollment_fee: number
          hero_strip: string | null
          hero_tagline: string | null
          house_rules: string | null
          id: number
          map_embed_url: string | null
          name: string
          opening_hours: Json
          parking_info: string | null
          phone: string | null
          postal_code: string | null
          pricing_info: string | null
          public_transport: string | null
          theme: Json | null
          updated_at: string
          website: string | null
        }
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          cancellation_policy?: string | null
          city?: string | null
          contract_url?: string | null
          country?: string | null
          email?: string | null
          enrollment_fee?: number
          hero_strip?: string | null
          hero_tagline?: string | null
          house_rules?: string | null
          id?: number
          map_embed_url?: string | null
          name?: string
          opening_hours?: Json
          parking_info?: string | null
          phone?: string | null
          postal_code?: string | null
          pricing_info?: string | null
          public_transport?: string | null
          theme?: Json | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          cancellation_policy?: string | null
          city?: string | null
          contract_url?: string | null
          country?: string | null
          email?: string | null
          enrollment_fee?: number
          hero_strip?: string | null
          hero_tagline?: string | null
          house_rules?: string | null
          id?: number
          map_embed_url?: string | null
          name?: string
          opening_hours?: Json
          parking_info?: string | null
          phone?: string | null
          postal_code?: string | null
          pricing_info?: string | null
          public_transport?: string | null
          theme?: Json | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      hero_slides: {
        Row: {
          address: string | null
          badge_color: string | null
          badge_label: string | null
          created_at: string
          cta_href: string | null
          cta_label: string | null
          cta_primary_href: string | null
          cta_primary_label: string | null
          cta_secondary_href: string | null
          cta_secondary_label: string | null
          eyebrow: string | null
          headline: string[] | null
          id: string
          image_alt: string | null
          image_url: string | null
          is_active: boolean
          offers: Json | null
          position: number
          promo_headline: string | null
          subtext: string | null
          subtext2: string | null
          tag_label: string | null
          type: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          badge_color?: string | null
          badge_label?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          cta_primary_href?: string | null
          cta_primary_label?: string | null
          cta_secondary_href?: string | null
          cta_secondary_label?: string | null
          eyebrow?: string | null
          headline?: string[] | null
          id?: string
          image_alt?: string | null
          image_url?: string | null
          is_active?: boolean
          offers?: Json | null
          position?: number
          promo_headline?: string | null
          subtext?: string | null
          subtext2?: string | null
          tag_label?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          badge_color?: string | null
          badge_label?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          cta_primary_href?: string | null
          cta_primary_label?: string | null
          cta_secondary_href?: string | null
          cta_secondary_label?: string | null
          eyebrow?: string | null
          headline?: string[] | null
          id?: string
          image_alt?: string | null
          image_url?: string | null
          is_active?: boolean
          offers?: Json | null
          position?: number
          promo_headline?: string | null
          subtext?: string | null
          subtext2?: string | null
          tag_label?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      instagram_posts: {
        Row: {
          category: string | null
          content_type: string
          created_at: string
          description: string | null
          embed_html: string
          id: string
          is_featured: boolean
          permalink: string
          published: boolean
          sort_order: number
          title: string
        }
        Insert: {
          category?: string | null
          content_type: string
          created_at?: string
          description?: string | null
          embed_html: string
          id?: string
          is_featured?: boolean
          permalink: string
          published?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          category?: string | null
          content_type?: string
          created_at?: string
          description?: string | null
          embed_html?: string
          id?: string
          is_featured?: boolean
          permalink?: string
          published?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      landing_sections: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          label: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          label: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          label?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      lead_requests: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          message: string | null
          phone: string | null
          source: string
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          message?: string | null
          phone?: string | null
          source?: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string | null
          phone?: string | null
          source?: string
          status?: string
        }
        Relationships: []
      }
      learning_tasks: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          session_id: string | null
          sort_order: number
          task_type: string
          title: string
          xp_reward: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          session_id?: string | null
          sort_order?: number
          task_type?: string
          title: string
          xp_reward?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          session_id?: string | null
          sort_order?: number
          task_type?: string
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "learning_tasks_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "curriculum_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      member_badges: {
        Row: {
          badge_id: string
          earned_at: string
          profile_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          profile_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_badges_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_badges_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      nav_pages: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          label: string
          sort_order: number
        }
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          label: string
          sort_order?: number
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      nav_preferences: {
        Row: {
          id: string
          items: Json
          nav_type: string
          profile_id: string
          updated_at: string
        }
        Insert: {
          id?: string
          items?: Json
          nav_type: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          id?: string
          items?: Json
          nav_type?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nav_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_settings: {
        Row: {
          id: number
          settings: Json
          updated_at: string
        }
        Insert: {
          id?: number
          settings?: Json
          updated_at?: string
        }
        Update: {
          id?: number
          settings?: Json
          updated_at?: string
        }
        Relationships: []
      }
      pricing_plans: {
        Row: {
          active: boolean
          category: string
          duration_months: number
          highlighted: boolean
          id: string
          price_per_month: number
          total_price: number | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          category: string
          duration_months: number
          highlighted?: boolean
          id?: string
          price_per_month: number
          total_price?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          duration_months?: number
          highlighted?: boolean
          id?: string
          price_per_month?: number
          total_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      profile_ranks: {
        Row: {
          belt_rank_id: string
          id: string
          notes: string | null
          profile_id: string
          promoted_at: string
          promoted_by: string | null
        }
        Insert: {
          belt_rank_id: string
          id?: string
          notes?: string | null
          profile_id: string
          promoted_at?: string
          promoted_by?: string | null
        }
        Update: {
          belt_rank_id?: string
          id?: string
          notes?: string | null
          profile_id?: string
          promoted_at?: string
          promoted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_ranks_belt_rank_id_fkey"
            columns: ["belt_rank_id"]
            isOneToOne: false
            referencedRelation: "belt_ranks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_ranks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_ranks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_ranks_promoted_by_fkey"
            columns: ["promoted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_ranks_promoted_by_fkey"
            columns: ["promoted_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          date_of_birth: string | null
          email: string
          full_name: string
          id: string
          invite_code: string | null
          language: string
          phone: string | null
          role: string
          telegram_handle: string | null
          whatsapp: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          date_of_birth?: string | null
          email: string
          full_name: string
          id: string
          invite_code?: string | null
          language?: string
          phone?: string | null
          role?: string
          telegram_handle?: string | null
          whatsapp?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string
          full_name?: string
          id?: string
          invite_code?: string | null
          language?: string
          phone?: string | null
          role?: string
          telegram_handle?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          profile_id: string
          role: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          profile_id: string
          role?: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          profile_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_answers: {
        Row: {
          answer_text: string
          id: string
          is_correct: boolean
          question_id: string
          sort_order: number
        }
        Insert: {
          answer_text: string
          id?: string
          is_correct?: boolean
          question_id: string
          sort_order?: number
        }
        Update: {
          answer_text?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: Json
          completed_at: string
          id: string
          passed: boolean
          profile_id: string
          quiz_id: string
          score: number
        }
        Insert: {
          answers?: Json
          completed_at?: string
          id?: string
          passed: boolean
          profile_id: string
          quiz_id: string
          score: number
        }
        Update: {
          answers?: Json
          completed_at?: string
          id?: string
          passed?: boolean
          profile_id?: string
          quiz_id?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          created_at: string
          explanation: string | null
          id: string
          question: string
          question_type: string
          quiz_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          explanation?: string | null
          id?: string
          question: string
          question_type?: string
          quiz_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          explanation?: string | null
          id?: string
          question?: string
          question_type?: string
          quiz_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          passing_score: number
          quiz_type: string
          session_id: string | null
          title: string
          updated_at: string
          xp_reward: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          passing_score?: number
          quiz_type?: string
          session_id?: string | null
          title: string
          updated_at?: string
          xp_reward?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          passing_score?: number
          quiz_type?: string
          session_id?: string | null
          title?: string
          updated_at?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "curriculum_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      rule_card_attempts: {
        Row: {
          answered_at: string
          id: string
          is_correct: boolean
          profile_id: string
          rule_card_id: string
          selected_index: number
        }
        Insert: {
          answered_at?: string
          id?: string
          is_correct: boolean
          profile_id: string
          rule_card_id: string
          selected_index: number
        }
        Update: {
          answered_at?: string
          id?: string
          is_correct?: boolean
          profile_id?: string
          rule_card_id?: string
          selected_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "rule_card_attempts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rule_card_attempts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rule_card_attempts_rule_card_id_fkey"
            columns: ["rule_card_id"]
            isOneToOne: false
            referencedRelation: "rule_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      rule_cards: {
        Row: {
          category: string
          correct_index: number
          created_at: string
          difficulty: string
          explanation: string
          id: string
          options: string[]
          question: string
          xp_reward: number
        }
        Insert: {
          category: string
          correct_index: number
          created_at?: string
          difficulty?: string
          explanation: string
          id?: string
          options: string[]
          question: string
          xp_reward?: number
        }
        Update: {
          category?: string
          correct_index?: number
          created_at?: string
          difficulty?: string
          explanation?: string
          id?: string
          options?: string[]
          question?: string
          xp_reward?: number
        }
        Relationships: []
      }
      session_notes: {
        Row: {
          author_id: string | null
          created_at: string
          id: string
          plan: string | null
          reflection: string | null
          session_id: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          created_at?: string
          id?: string
          plan?: string | null
          reflection?: string | null
          session_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          created_at?: string
          id?: string
          plan?: string | null
          reflection?: string | null
          session_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_notes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_ratings: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          profile_id: string
          rating: number
          session_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          profile_id: string
          rating: number
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          profile_id?: string
          rating?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_ratings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_ratings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_ratings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_techniques: {
        Row: {
          phase: string
          session_id: string
          sort_order: number
          technique_id: string
        }
        Insert: {
          phase?: string
          session_id: string
          sort_order?: number
          technique_id: string
        }
        Update: {
          phase?: string
          session_id?: string
          sort_order?: number
          technique_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_techniques_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "curriculum_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_techniques_technique_id_fkey"
            columns: ["technique_id"]
            isOneToOne: false
            referencedRelation: "techniques"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_categories: {
        Row: {
          id: string
          name: string
          order: number
        }
        Insert: {
          id?: string
          name: string
          order: number
        }
        Update: {
          id?: string
          name?: string
          order?: number
        }
        Relationships: []
      }
      skill_progress: {
        Row: {
          id: string
          profile_id: string
          skill_id: string
          status: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          skill_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          skill_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_progress_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skill_progress_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skill_progress_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
        ]
      }
      skills: {
        Row: {
          belt_rank_id: string | null
          category_id: string
          description: string | null
          id: string
          name: string
          order: number
          video_url: string | null
        }
        Insert: {
          belt_rank_id?: string | null
          category_id: string
          description?: string | null
          id?: string
          name: string
          order: number
          video_url?: string | null
        }
        Update: {
          belt_rank_id?: string | null
          category_id?: string
          description?: string | null
          id?: string
          name?: string
          order?: number
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skills_belt_rank_id_fkey"
            columns: ["belt_rank_id"]
            isOneToOne: false
            referencedRelation: "belt_ranks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skills_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "skill_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      sparring_pairings: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          outcome: string | null
          profile_a_id: string
          profile_b_id: string
          recorded_by: string | null
          rounds: number
          session_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          outcome?: string | null
          profile_a_id: string
          profile_b_id: string
          recorded_by?: string | null
          rounds?: number
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          outcome?: string | null
          profile_a_id?: string
          profile_b_id?: string
          recorded_by?: string | null
          rounds?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sparring_pairings_profile_a_id_fkey"
            columns: ["profile_a_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sparring_pairings_profile_a_id_fkey"
            columns: ["profile_a_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sparring_pairings_profile_b_id_fkey"
            columns: ["profile_b_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sparring_pairings_profile_b_id_fkey"
            columns: ["profile_b_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sparring_pairings_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sparring_pairings_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sparring_pairings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          category: string
          created_at: string
          duration_months: number
          end_date: string | null
          id: string
          notes: string | null
          payment_method: string | null
          price_per_month: number
          profile_id: string
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          duration_months: number
          end_date?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          price_per_month: number
          profile_id: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          duration_months?: number
          end_date?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          price_per_month?: number
          profile_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      task_completions: {
        Row: {
          completed_at: string
          notes: string | null
          profile_id: string
          task_id: string
        }
        Insert: {
          completed_at?: string
          notes?: string | null
          profile_id: string
          task_id: string
        }
        Update: {
          completed_at?: string
          notes?: string | null
          profile_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_completions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_completions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_completions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "learning_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      techniques: {
        Row: {
          belt_level: string
          category: string
          common_mistakes: string[]
          created_at: string
          description: string | null
          gi: boolean
          id: string
          key_details: string[]
          name: string
          position: string | null
          slug: string
          video_url: string | null
        }
        Insert: {
          belt_level?: string
          category: string
          common_mistakes?: string[]
          created_at?: string
          description?: string | null
          gi?: boolean
          id?: string
          key_details?: string[]
          name: string
          position?: string | null
          slug: string
          video_url?: string | null
        }
        Update: {
          belt_level?: string
          category?: string
          common_mistakes?: string[]
          created_at?: string
          description?: string | null
          gi?: boolean
          id?: string
          key_details?: string[]
          name?: string
          position?: string | null
          slug?: string
          video_url?: string | null
        }
        Relationships: []
      }
      timer_feedback: {
        Row: {
          created_at: string
          id: string
          note: string | null
          rating: number | null
          session_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          rating?: number | null
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          rating?: number | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "timer_feedback_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "timer_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      timer_sessions: {
        Row: {
          completed_rounds: number
          created_at: string
          ended_at: string | null
          exercise_name: string | null
          id: string
          profile_id: string | null
          rest_duration_s: number
          round_count: number
          round_duration_s: number
          started_at: string
        }
        Insert: {
          completed_rounds?: number
          created_at?: string
          ended_at?: string | null
          exercise_name?: string | null
          id?: string
          profile_id?: string | null
          rest_duration_s?: number
          round_count: number
          round_duration_s: number
          started_at?: string
        }
        Update: {
          completed_rounds?: number
          created_at?: string
          ended_at?: string | null
          exercise_name?: string | null
          id?: string
          profile_id?: string | null
          rest_duration_s?: number
          round_count?: number
          round_duration_s?: number
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "timer_sessions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timer_sessions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_participants: {
        Row: {
          confirmed_at: string | null
          confirmed_by: string | null
          division: string | null
          id: string
          notes: string | null
          placement: number | null
          placement_confirmed: boolean
          placement_source: string | null
          profile_id: string
          registered_at: string
          tournament_id: string
          weight_class: string | null
        }
        Insert: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          division?: string | null
          id?: string
          notes?: string | null
          placement?: number | null
          placement_confirmed?: boolean
          placement_source?: string | null
          profile_id: string
          registered_at?: string
          tournament_id: string
          weight_class?: string | null
        }
        Update: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          division?: string | null
          id?: string
          notes?: string | null
          placement?: number | null
          placement_confirmed?: boolean
          placement_source?: string | null
          profile_id?: string
          registered_at?: string
          tournament_id?: string
          weight_class?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tournament_participants_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_participants_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_participants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_participants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_participants_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_registrations: {
        Row: {
          created_at: string
          gi_nogi: string | null
          id: string
          notes: string | null
          profile_id: string
          status: string
          tournament_id: string
          weight_category: string | null
        }
        Insert: {
          created_at?: string
          gi_nogi?: string | null
          id?: string
          notes?: string | null
          profile_id: string
          status?: string
          tournament_id: string
          weight_category?: string | null
        }
        Update: {
          created_at?: string
          gi_nogi?: string | null
          id?: string
          notes?: string | null
          profile_id?: string
          status?: string
          tournament_id?: string
          weight_category?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tournament_registrations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_registrations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_registrations_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          coach_id: string | null
          created_at: string
          date: string
          description: string | null
          end_date: string | null
          external_url: string | null
          id: string
          location: string
          name: string
          registration_deadline: string | null
          status: string
          type: string
        }
        Insert: {
          coach_id?: string | null
          created_at?: string
          date: string
          description?: string | null
          end_date?: string | null
          external_url?: string | null
          id?: string
          location: string
          name: string
          registration_deadline?: string | null
          status?: string
          type?: string
        }
        Update: {
          coach_id?: string | null
          created_at?: string
          date?: string
          description?: string | null
          end_date?: string | null
          external_url?: string | null
          id?: string
          location?: string
          name?: string
          registration_deadline?: string | null
          status?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournaments_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournaments_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      training_group_members: {
        Row: {
          group_id: string
          joined_at: string
          profile_id: string
        }
        Insert: {
          group_id: string
          joined_at?: string
          profile_id: string
        }
        Update: {
          group_id?: string
          joined_at?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "training_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_group_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_group_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      training_groups: {
        Row: {
          coach_id: string | null
          color: string
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          coach_id?: string | null
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          coach_id?: string | null
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_groups_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_groups_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      training_logs: {
        Row: {
          conditioning: number | null
          energy: number | null
          focus_areas: string[]
          id: string
          logged_at: string
          mental: number | null
          mood_after: number | null
          mood_before: number
          next_goal: string | null
          notes: string | null
          profile_id: string
          session_id: string | null
          technique: number | null
        }
        Insert: {
          conditioning?: number | null
          energy?: number | null
          focus_areas?: string[]
          id?: string
          logged_at?: string
          mental?: number | null
          mood_after?: number | null
          mood_before: number
          next_goal?: string | null
          notes?: string | null
          profile_id: string
          session_id?: string | null
          technique?: number | null
        }
        Update: {
          conditioning?: number | null
          energy?: number | null
          focus_areas?: string[]
          id?: string
          logged_at?: string
          mental?: number | null
          mood_after?: number | null
          mood_before?: number
          next_goal?: string | null
          notes?: string | null
          profile_id?: string
          session_id?: string | null
          technique?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "training_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      training_reports: {
        Row: {
          author_id: string | null
          body_md: string
          created_at: string
          hashtags: string[]
          id: string
          instagram_caption: string
          media: Json
          notes_raw: string
          published_at: string | null
          session_id: string | null
          status: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body_md?: string
          created_at?: string
          hashtags?: string[]
          id?: string
          instagram_caption?: string
          media?: Json
          notes_raw?: string
          published_at?: string | null
          session_id?: string | null
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body_md?: string
          created_at?: string
          hashtags?: string[]
          id?: string
          instagram_caption?: string
          media?: Json
          notes_raw?: string
          published_at?: string | null
          session_id?: string | null
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_reports_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_reports_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_reports_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_events: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          profile_id: string
          source: string
          source_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          profile_id: string
          source: string
          source_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          profile_id?: string
          source?: string
          source_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "xp_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xp_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_coaches"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_coaches: {
        Row: {
          avatar_url: string | null
          full_name: string | null
          id: string | null
          role: string | null
        }
        Insert: {
          avatar_url?: string | null
          full_name?: string | null
          id?: string | null
          role?: string | null
        }
        Update: {
          avatar_url?: string | null
          full_name?: string | null
          id?: string | null
          role?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      book_class: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      get_my_role: { Args: never; Returns: string }
      insert_lead_with_rate_limit: {
        Args: {
          p_email: string
          p_full_name: string
          p_ip_address: string
          p_message: string
          p_phone: string
          p_source: string
        }
        Returns: Json
      }
      leaderboard_top: {
        Args: { n?: number }
        Returns: {
          badge_count: number
          full_name: string
          profile_id: string
          total_xp: number
        }[]
      }
      promote_waitlist: { Args: { p_session_id: string }; Returns: string }
      update_notification_channel: {
        Args: { p_channel: string; p_enabled: boolean; p_event_key: string }
        Returns: undefined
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
