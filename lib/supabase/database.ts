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
    }
    Views: Record<string, never>
    Functions: {
      allow_album_pin_attempt: {
        Args: { p_ip_digest: string }
        Returns: boolean
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
