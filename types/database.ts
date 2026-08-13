export type QuoteStatus = "draft" | "sent" | "accepted" | "declined";
export type FollowUpStatus = "pending" | "sent" | "cancelled" | "failed";
export type SubscriptionPlan = "trial" | "solo" | "team" | "pro";
export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "incomplete";
export type ActivityType =
  | "quote_created"
  | "quote_sent"
  | "quote_viewed"
  | "quote_accepted"
  | "quote_declined"
  | "follow_up_sent"
  | "follow_up_failed"
  | "note";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          company_name: string;
          contact_name: string | null;
          phone: string | null;
          follow_ups_enabled: boolean;
          quote_number_seq: number;
          plan: SubscriptionPlan;
          subscription_status: SubscriptionStatus;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          trial_ends_at: string;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
          email: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      customers: {
        Row: {
          id: string;
          user_id: string;
          customer_name: string;
          phone: string | null;
          email: string | null;
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["customers"]["Row"]> & {
          user_id: string;
          customer_name: string;
        };
        Update: Partial<Database["public"]["Tables"]["customers"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "customers_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      quotes: {
        Row: {
          id: string;
          user_id: string;
          customer_id: string;
          quote_number: string;
          job_description: string;
          ai_summary: string | null;
          labour_cost: number;
          material_cost: number;
          total_cost: number;
          status: QuoteStatus;
          follow_ups_enabled: boolean;
          public_token: string;
          sent_at: string | null;
          accepted_at: string | null;
          declined_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["quotes"]["Row"]> & {
          user_id: string;
          customer_id: string;
          quote_number: string;
          job_description: string;
        };
        Update: Partial<Database["public"]["Tables"]["quotes"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "quotes_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      follow_up_templates: {
        Row: {
          id: string;
          user_id: string;
          day_offset: number;
          subject: string;
          message: string;
          enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["follow_up_templates"]["Row"]
        > & {
          user_id: string;
          day_offset: number;
          message: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["follow_up_templates"]["Row"]
        >;
        Relationships: [
          {
            foreignKeyName: "follow_up_templates_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      follow_ups: {
        Row: {
          id: string;
          quote_id: string;
          template_id: string | null;
          day_offset: number;
          send_date: string;
          status: FollowUpStatus;
          message: string;
          sent_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["follow_ups"]["Row"]> & {
          quote_id: string;
          day_offset: number;
          send_date: string;
          message: string;
        };
        Update: Partial<Database["public"]["Tables"]["follow_ups"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "follow_ups_quote_id_fkey";
            columns: ["quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["id"];
          },
        ];
      };
      activities: {
        Row: {
          id: string;
          quote_id: string;
          user_id: string;
          type: ActivityType;
          description: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["activities"]["Row"]> & {
          quote_id: string;
          user_id: string;
          description: string;
        };
        Update: Partial<Database["public"]["Tables"]["activities"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "activities_quote_id_fkey";
            columns: ["quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      next_quote_number: {
        Args: { p_user_id: string };
        Returns: string;
      };
      get_quote_by_token: {
        Args: { p_token: string };
        Returns: {
          quote_id: string;
          quote_number: string;
          job_description: string;
          ai_summary: string | null;
          labour_cost: number;
          material_cost: number;
          total_cost: number;
          status: QuoteStatus;
          sent_at: string | null;
          accepted_at: string | null;
          declined_at: string | null;
          created_at: string;
          customer_name: string;
          customer_email: string | null;
          customer_phone: string | null;
          customer_address: string | null;
          company_name: string;
          company_phone: string | null;
          company_email: string | null;
        }[];
      };
      record_quote_view: {
        Args: { p_token: string };
        Returns: undefined;
      };
      respond_to_quote: {
        Args: { p_token: string; p_response: string };
        Returns: QuoteStatus;
      };
    };
    Enums: {
      quote_status: QuoteStatus;
      follow_up_status: FollowUpStatus;
      activity_type: ActivityType;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Customer = Database["public"]["Tables"]["customers"]["Row"];
export type Quote = Database["public"]["Tables"]["quotes"]["Row"];
export type FollowUpTemplate =
  Database["public"]["Tables"]["follow_up_templates"]["Row"];
export type FollowUp = Database["public"]["Tables"]["follow_ups"]["Row"];
export type Activity = Database["public"]["Tables"]["activities"]["Row"];
