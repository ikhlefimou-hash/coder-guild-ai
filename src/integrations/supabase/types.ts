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
      ai_chats: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          chat_id: string
          content: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["ai_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          content: string
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["ai_role"]
          user_id: string
        }
        Update: {
          chat_id?: string
          content?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["ai_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "ai_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      app_user_connections: {
        Row: {
          connection_key_ciphertext: string
          connector_id: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_key_ciphertext: string
          connector_id: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          connection_key_ciphertext?: string
          connector_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenge_attempts: {
        Row: {
          challenge_id: string
          code: string
          created_at: string
          hints_used: number
          id: string
          language: string
          passed: boolean
          passed_count: number
          total_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          code: string
          created_at?: string
          hints_used?: number
          id?: string
          language: string
          passed: boolean
          passed_count: number
          total_count: number
          user_id: string
        }
        Update: {
          challenge_id?: string
          code?: string
          created_at?: string
          hints_used?: number
          id?: string
          language?: string
          passed?: boolean
          passed_count?: number
          total_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_attempts_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_completions: {
        Row: {
          challenge_id: string
          created_at: string
          hints_used: number
          id: string
          language: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          created_at?: string
          hints_used?: number
          id?: string
          language?: string
          user_id: string
          xp: number
        }
        Update: {
          challenge_id?: string
          created_at?: string
          hints_used?: number
          id?: string
          language?: string
          user_id?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_completions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_hint_usage: {
        Row: {
          challenge_id: string
          hints_used: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          hints_used?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          hints_used?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_hint_usage_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_hints: {
        Row: {
          body: NonNullable<Json>
          challenge_id: string
          idx: number
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          challenge_id: string
          idx: number
        }
        Update: {
          body?: NonNullable<Json>
          challenge_id?: string
          idx?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_hints_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_solutions: {
        Row: {
          challenge_id: string
          code: NonNullable<Json>
          explanation: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          code: NonNullable<Json>
          explanation: NonNullable<Json>
        }
        Update: {
          challenge_id?: string
          code?: NonNullable<Json>
          explanation?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "challenge_solutions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: true
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_tests: {
        Row: {
          args: NonNullable<Json>
          challenge_id: string
          expected: NonNullable<Json>
          id: string
          idx: number
          is_hidden: boolean
        }
        ComputedFields: never
        Insert: {
          args: NonNullable<Json>
          challenge_id: string
          expected: NonNullable<Json>
          id?: string
          idx: number
          is_hidden?: boolean
        }
        Update: {
          args?: NonNullable<Json>
          challenge_id?: string
          expected?: NonNullable<Json>
          id?: string
          idx?: number
          is_hidden?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "challenge_tests_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      coding_challenges: {
        Row: {
          created_at: string
          description: NonNullable<Json>
          difficulty: string
          fn_name: string | null
          id: string
          is_active: boolean
          languages: string[]
          level: number
          params: string
          sort: number
          title: NonNullable<Json>
          topic: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: NonNullable<Json>
          difficulty?: string
          fn_name?: string | null
          id: string
          is_active?: boolean
          languages?: string[]
          level?: number
          params?: string
          sort?: number
          title?: NonNullable<Json>
          topic?: string
          xp: number
        }
        Update: {
          created_at?: string
          description?: NonNullable<Json>
          difficulty?: string
          fn_name?: string | null
          id?: string
          is_active?: boolean
          languages?: string[]
          level?: number
          params?: string
          sort?: number
          title?: NonNullable<Json>
          topic?: string
          xp?: number
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          attachment_name: string | null
          attachment_type: string | null
          attachment_url: string | null
          content: string | null
          created_at: string
          encrypted_content: string | null
          id: string
          iv: string | null
          key_for_recipient: string | null
          key_for_sender: string | null
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          content?: string | null
          created_at?: string
          encrypted_content?: string | null
          id?: string
          iv?: string | null
          key_for_recipient?: string | null
          key_for_sender?: string | null
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          content?: string | null
          created_at?: string
          encrypted_content?: string | null
          id?: string
          iv?: string | null
          key_for_recipient?: string | null
          key_for_sender?: string | null
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      git_remotes: {
        Row: {
          configured_by: string
          owner: string
          provider: string
          repository: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          configured_by: string
          owner: string
          provider?: string
          repository: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          configured_by?: string
          owner?: string
          provider?: string
          repository?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "git_remotes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      git_repositories: {
        Row: {
          objects: NonNullable<Json>
          revision: number
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          objects?: NonNullable<Json>
          revision?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          objects?: NonNullable<Json>
          revision?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "git_repositories_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      group_images: {
        Row: {
          caption: string | null
          created_at: string
          group_id: string
          id: string
          public_url: string
          storage_path: string
          uploader_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          group_id: string
          id?: string
          public_url: string
          storage_path: string
          uploader_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          group_id?: string
          id?: string
          public_url?: string
          storage_path?: string
          uploader_id?: string
        }
        Relationships: []
      }
      group_join_requests: {
        Row: {
          created_at: string
          group_id: string
          id: string
          status: Database["public"]["Enums"]["join_request_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          status?: Database["public"]["Enums"]["join_request_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          status?: Database["public"]["Enums"]["join_request_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_join_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["group_member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["group_member_role"]
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["group_member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_posts: {
        Row: {
          author_id: string
          content: string
          created_at: string
          group_id: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          created_at?: string
          group_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          group_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_posts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_workspaces: {
        Row: {
          created_at: string
          created_by: string
          group_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          group_id: string
          id?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          group_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_workspaces_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: true
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          allow_all_post: boolean
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          updated_at: string
          visibility: Database["public"]["Enums"]["group_visibility"]
        }
        ComputedFields: never
        Insert: {
          allow_all_post?: boolean
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["group_visibility"]
        }
        Update: {
          allow_all_post?: boolean
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["group_visibility"]
        }
        Relationships: []
      }
      ideas: {
        Row: {
          category: string | null
          cover_url: string | null
          created_at: string
          description: string
          full_code: string | null
          id: string
          is_published: boolean
          preview_code: string | null
          price: number
          seller_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description: string
          full_code?: string | null
          id?: string
          is_published?: boolean
          preview_code?: string | null
          price?: number
          seller_id: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          full_code?: string | null
          id?: string
          is_published?: boolean
          preview_code?: string | null
          price?: number
          seller_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      lab_lessons: {
        Row: {
          band: string
          body: NonNullable<Json>
          challenge_ids: string[]
          example: string
          slug: string
          sort: number
          title: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          band: string
          body: NonNullable<Json>
          challenge_ids?: string[]
          example?: string
          slug: string
          sort: number
          title: NonNullable<Json>
        }
        Update: {
          band?: string
          body?: NonNullable<Json>
          challenge_ids?: string[]
          example?: string
          slug?: string
          sort?: number
          title?: NonNullable<Json>
        }
        Relationships: []
      }
      lab_levels: {
        Row: {
          example: NonNullable<Json>
          lesson: NonNullable<Json>
          level: number
          slug: string
          title: NonNullable<Json>
          unlock_required: number
        }
        ComputedFields: never
        Insert: {
          example?: NonNullable<Json>
          lesson: NonNullable<Json>
          level: number
          slug: string
          title: NonNullable<Json>
          unlock_required?: number
        }
        Update: {
          example?: NonNullable<Json>
          lesson?: NonNullable<Json>
          level?: number
          slug?: string
          title?: NonNullable<Json>
          unlock_required?: number
        }
        Relationships: []
      }
      lessons: {
        Row: {
          author_id: string
          category: string | null
          cover_url: string | null
          created_at: string
          description: string
          id: string
          is_published: boolean
          price: number
          title: string
          type: Database["public"]["Enums"]["lesson_type"]
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description: string
          id?: string
          is_published?: boolean
          price?: number
          title: string
          type?: Database["public"]["Enums"]["lesson_type"]
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          author_id?: string
          category?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          id?: string
          is_published?: boolean
          price?: number
          title?: string
          type?: Database["public"]["Enums"]["lesson_type"]
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          experience_level:
            | Database["public"]["Enums"]["experience_level"]
            | null
          first_name: string | null
          full_name: string | null
          id: string
          is_suspended: boolean
          is_teacher: boolean
          is_verified: boolean
          last_name: string | null
          public_key: string | null
          skills: string[] | null
          specialty: string | null
          trust_score: number
          updated_at: string
          username: string
          verification_notes: string | null
          verification_score: number | null
          verification_status: string
          verification_submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          experience_level?:
            | Database["public"]["Enums"]["experience_level"]
            | null
          first_name?: string | null
          full_name?: string | null
          id: string
          is_suspended?: boolean
          is_teacher?: boolean
          is_verified?: boolean
          last_name?: string | null
          public_key?: string | null
          skills?: string[] | null
          specialty?: string | null
          trust_score?: number
          updated_at?: string
          username: string
          verification_notes?: string | null
          verification_score?: number | null
          verification_status?: string
          verification_submitted_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          experience_level?:
            | Database["public"]["Enums"]["experience_level"]
            | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          is_suspended?: boolean
          is_teacher?: boolean
          is_verified?: boolean
          last_name?: string | null
          public_key?: string | null
          skills?: string[] | null
          specialty?: string | null
          trust_score?: number
          updated_at?: string
          username?: string
          verification_notes?: string | null
          verification_score?: number | null
          verification_status?: string
          verification_submitted_at?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          reason: string
          reporter_id: string
          status: Database["public"]["Enums"]["report_status"]
          target_id: string
          target_type: Database["public"]["Enums"]["report_target"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          reason: string
          reporter_id: string
          status?: Database["public"]["Enums"]["report_status"]
          target_id: string
          target_type: Database["public"]["Enums"]["report_target"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          status?: Database["public"]["Enums"]["report_status"]
          target_id?: string
          target_type?: Database["public"]["Enums"]["report_target"]
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          rating: number
          request_id: string
          reviewee_id: string
          reviewer_id: string
          service_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          request_id: string
          reviewee_id: string
          reviewer_id: string
          service_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          request_id?: string
          reviewee_id?: string
          reviewer_id?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          message: string
          seller_id: string
          service_id: string
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          message: string
          seller_id: string
          service_id: string
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          message?: string
          seller_id?: string
          service_id?: string
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          category: string | null
          created_at: string
          description: string
          id: string
          is_active: boolean
          price: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description: string
          id?: string
          is_active?: boolean
          price: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          price?: number
          title?: string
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
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
      verification_requests: {
        Row: {
          ai_analysis: string | null
          ai_score: number | null
          bio: string | null
          created_at: string
          experience_years: number | null
          github_url: string | null
          id: string
          is_teacher: boolean | null
          portfolio_links: string[] | null
          reviewed_at: string | null
          skills: string[] | null
          specialty: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: string | null
          ai_score?: number | null
          bio?: string | null
          created_at?: string
          experience_years?: number | null
          github_url?: string | null
          id?: string
          is_teacher?: boolean | null
          portfolio_links?: string[] | null
          reviewed_at?: string | null
          skills?: string[] | null
          specialty?: string | null
          status?: string
          user_id: string
        }
        Update: {
          ai_analysis?: string | null
          ai_score?: number | null
          bio?: string | null
          created_at?: string
          experience_years?: number | null
          github_url?: string | null
          id?: string
          is_teacher?: boolean | null
          portfolio_links?: string[] | null
          reviewed_at?: string | null
          skills?: string[] | null
          specialty?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      workspace_activity: {
        Row: {
          action: string
          created_at: string
          details: NonNullable<Json>
          id: number
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: NonNullable<Json>
          id?: never
          user_id: string
          workspace_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: never
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_activity_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_documents: {
        Row: {
          content: string
          file_id: string
          revision: number
          snapshot: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          file_id: string
          revision?: number
          snapshot: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          content?: string
          file_id?: string
          revision?: number
          snapshot?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_documents_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: true
            referencedRelation: "workspace_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_documents_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_files: {
        Row: {
          created_by: string
          id: string
          is_folder: boolean
          language: string
          name: string
          parent_id: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_by: string
          id?: string
          is_folder?: boolean
          language?: string
          name: string
          parent_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_by?: string
          id?: string
          is_folder?: boolean
          language?: string
          name?: string
          parent_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_files_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_files_workspace_id_parent_id_fkey"
            columns: ["workspace_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "workspace_files"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      workspace_oauth_requests: {
        Row: {
          created_at: string
          id: string
          nonce: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nonce: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nonce?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_oauth_requests_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_permissions: {
        Row: {
          permissions: string[]
          role_name: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          permissions?: string[]
          role_name?: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          permissions?: string[]
          role_name?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_permissions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_sessions: {
        Row: {
          client_id: number
          file_id: string | null
          id: string
          state: NonNullable<Json>
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          client_id: number
          file_id?: string | null
          id: string
          state?: NonNullable<Json>
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          client_id?: number
          file_id?: string | null
          id?: string
          state?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_sessions_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "workspace_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_sessions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "group_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_post_in_group: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      complete_challenge: { Args: { _challenge_id: string }; Returns: number }
      get_challenge_tests: {
        Args: { _challenge_id: string }
        Returns: {
          args: Json
          expected: Json
          idx: number
          is_hidden: boolean
        }[]
      }
      get_group_role: {
        Args: { _group_id: string; _user_id: string }
        Returns: Database["public"]["Enums"]["group_member_role"]
      }
      get_hints: { Args: { _challenge_id: string }; Returns: Json }
      get_lab_leaderboard: {
        Args: {
          _language?: string
          _limit?: number
          _scope?: string
          _search?: string
        }
        Returns: {
          avatar_url: string
          full_name: string
          is_me: boolean
          is_verified: boolean
          rnk: number
          skill_level: number
          solved: number
          success_rate: number
          user_id: string
          username: string
          xp: number
        }[]
      }
      get_lab_stats: { Args: { _user_id: string }; Returns: Json }
      get_leaderboard: {
        Args: { _limit?: number }
        Returns: {
          avatar_url: string
          full_name: string
          is_verified: boolean
          solved: number
          user_id: string
          username: string
          xp: number
        }[]
      }
      get_solution: {
        Args: { _challenge_id: string; _language: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_group_admin: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      lab_level_unlocked: {
        Args: { _level: number; _user: string }
        Returns: boolean
      }
      lab_skill_level: { Args: { _xp: number }; Returns: number }
      reveal_hint: { Args: { _challenge_id: string }; Returns: Json }
      submit_solution: {
        Args: {
          _challenge_id: string
          _code: string
          _language: string
          _outputs: Json
        }
        Returns: Json
      }
      workspace_allowed: {
        Args: { _permission: string; _user: string; _workspace: string }
        Returns: boolean
      }
      workspace_create: {
        Args: { _actor: string; _group: string }
        Returns: string
      }
      workspace_git_apply: {
        Args: { _actor: string; _data: Json; _workspace: string }
        Returns: Json
      }
      workspace_mutate: {
        Args: {
          _action: string
          _actor: string
          _data: Json
          _workspace: string
        }
        Returns: Json
      }
      workspace_notify: { Args: { _workspace: string }; Returns: undefined }
    }
    Enums: {
      ai_role: "user" | "assistant"
      app_role: "admin" | "moderator" | "user"
      experience_level: "beginner" | "intermediate" | "advanced" | "expert"
      group_member_role: "admin" | "moderator" | "member"
      group_visibility: "public" | "private"
      join_request_status: "pending" | "approved" | "rejected"
      lesson_type: "free" | "paid"
      report_status: "pending" | "reviewed" | "resolved" | "dismissed"
      report_target: "service" | "user" | "review"
      request_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "completed"
        | "cancelled"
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
    Enums: {
      ai_role: ["user", "assistant"],
      app_role: ["admin", "moderator", "user"],
      experience_level: ["beginner", "intermediate", "advanced", "expert"],
      group_member_role: ["admin", "moderator", "member"],
      group_visibility: ["public", "private"],
      join_request_status: ["pending", "approved", "rejected"],
      lesson_type: ["free", "paid"],
      report_status: ["pending", "reviewed", "resolved", "dismissed"],
      report_target: ["service", "user", "review"],
      request_status: [
        "pending",
        "accepted",
        "rejected",
        "completed",
        "cancelled",
      ],
    },
  },
} as const
