import type { MomentCategory } from '@/lib/moment-types'

export type Database = {
  public: {
    Tables: {
      moments: {
        Row: {
          id: string
          title: string
          caption: string
          location: string
          moment_date: string
          image_url: string
          category: MomentCategory
          is_locked: boolean
          unlock_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          caption?: string
          location?: string
          moment_date: string
          image_url: string
          category: MomentCategory
          is_locked?: boolean
          unlock_at?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['moments']['Insert']>
        Relationships: []
      }
      moment_notes: {
        Row: {
          id: string
          moment_id: string
          author_name: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          moment_id: string
          author_name: string
          content: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['moment_notes']['Insert']>
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          email: string
          display_name: string
          role: 'admin' | 'viewer'
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & Pick<Database['public']['Tables']['profiles']['Row'], 'id' | 'email'>
        Update: Partial<Database['public']['Tables']['profiles']['Row']>
        Relationships: []
      }
      site_settings: {
        Row: {
          id: number
          proposal_title: string
          proposal_intro: string
          proposal_detail: string
          yes_label: string
          no_label: string
          yes_message: string
          later_message: string
          since_month: string
          spotify_playlist_url: string
          hero_image_path: string | null
          signature: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['site_settings']['Row']>
        Update: Partial<Database['public']['Tables']['site_settings']['Row']>
        Relationships: []
      }
      love_letters: {
        Row: {
          id: string
          title: string
          body: string
          image_path: string | null
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['love_letters']['Row']> & Pick<Database['public']['Tables']['love_letters']['Row'], 'title' | 'body'>
        Update: Partial<Database['public']['Tables']['love_letters']['Row']>
        Relationships: []
      }
      site_auth_rate_limits: {
        Row: {
          ip_digest: string
          attempt_count: number
          window_started_at: string
        }
        Insert: Database['public']['Tables']['site_auth_rate_limits']['Row']
        Update: Partial<Database['public']['Tables']['site_auth_rate_limits']['Row']>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      allow_album_pin_attempt: {
        Args: { p_ip_digest: string }
        Returns: boolean
      }
      allow_site_auth_attempt: {
        Args: { p_ip_digest: string }
        Returns: boolean
      }
      set_profile_role: {
        Args: { p_actor_id: string; p_target_id: string; p_role: 'admin' | 'viewer' }
        Returns: boolean
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
