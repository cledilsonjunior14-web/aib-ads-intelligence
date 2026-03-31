export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          name: string
          meta_account_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          meta_account_id: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          meta_account_id?: string
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          role: 'admin' | 'viewer'
          client_id: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          role: 'admin' | 'viewer'
          client_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          role?: 'admin' | 'viewer'
          client_id?: string | null
          created_at?: string
        }
      }
      campaigns: {
        Row: {
          id: string
          client_id: string
          meta_campaign_id: string
          name: string
          objective: string | null
          status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          meta_campaign_id: string
          name: string
          objective?: string | null
          status?: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          meta_campaign_id?: string
          name?: string
          objective?: string | null
          status?: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' | null
          created_at?: string
          updated_at?: string
        }
      }
      adsets: {
        Row: {
          id: string
          campaign_id: string
          client_id: string
          meta_adset_id: string
          name: string
          status: string | null
          daily_budget: number | null
          lifetime_budget: number | null
        }
        Insert: {
          id?: string
          campaign_id: string
          client_id: string
          meta_adset_id: string
          name: string
          status?: string | null
          daily_budget?: number | null
          lifetime_budget?: number | null
        }
        Update: {
          id?: string
          campaign_id?: string
          client_id?: string
          meta_adset_id?: string
          name?: string
          status?: string | null
          daily_budget?: number | null
          lifetime_budget?: number | null
        }
      }
      ads: {
        Row: {
          id: string
          adset_id: string
          client_id: string
          meta_ad_id: string
          name: string
          status: string | null
          creative_type: 'image' | 'video' | 'carousel' | null
          creative_thumbnail_url: string | null
        }
        Insert: {
          id?: string
          adset_id: string
          client_id: string
          meta_ad_id: string
          name: string
          status?: string | null
          creative_type?: 'image' | 'video' | 'carousel' | null
          creative_thumbnail_url?: string | null
        }
        Update: {
          id?: string
          adset_id?: string
          client_id?: string
          meta_ad_id?: string
          name?: string
          status?: string | null
          creative_type?: 'image' | 'video' | 'carousel' | null
          creative_thumbnail_url?: string | null
        }
      }
      metrics_daily: {
        Row: {
          id: string
          entity_type: 'account' | 'campaign' | 'adset' | 'ad' | null
          entity_id: string
          client_id: string
          date: string
          impressions: number
          reach: number
          frequency: number
          clicks: number
          link_clicks: number
          ctr: number
          cpm: number
          cpc: number
          spend: number
          results: number
          result_type: string | null
          cost_per_result: number
          roas: number
          video_views: number
          video_thruplay: number
          hook_rate: number
          hold_rate: number
          outbound_clicks: number
          outbound_ctr: number
          landing_page_views: number
          created_at: string
        }
        Insert: {
          id?: string
          entity_type?: 'account' | 'campaign' | 'adset' | 'ad' | null
          entity_id: string
          client_id: string
          date: string
          impressions?: number
          reach?: number
          frequency?: number
          clicks?: number
          link_clicks?: number
          ctr?: number
          cpm?: number
          cpc?: number
          spend?: number
          results?: number
          result_type?: string | null
          cost_per_result?: number
          roas?: number
          video_views?: number
          video_thruplay?: number
          hook_rate?: number
          hold_rate?: number
          outbound_clicks?: number
          outbound_ctr?: number
          landing_page_views?: number
          created_at?: string
        }
        Update: {
          id?: string
          entity_type?: 'account' | 'campaign' | 'adset' | 'ad' | null
          entity_id?: string
          client_id?: string
          date?: string
          impressions?: number
          reach?: number
          frequency?: number
          clicks?: number
          link_clicks?: number
          ctr?: number
          cpm?: number
          cpc?: number
          spend?: number
          results?: number
          result_type?: string | null
          cost_per_result?: number
          roas?: number
          video_views?: number
          video_thruplay?: number
          hook_rate?: number
          hold_rate?: number
          outbound_clicks?: number
          outbound_ctr?: number
          landing_page_views?: number
          created_at?: string
        }
      }
      ai_insights: {
        Row: {
          id: string
          client_id: string
          entity_type: string
          entity_id: string
          date_range_start: string
          date_range_end: string
          insight_text: string
          generated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          entity_type: string
          entity_id: string
          date_range_start: string
          date_range_end: string
          insight_text: string
          generated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          entity_type?: string
          entity_id?: string
          date_range_start?: string
          date_range_end?: string
          insight_text?: string
          generated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
