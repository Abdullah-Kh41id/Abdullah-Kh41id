export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type ProfileRow = {
  id: string;
  email: string;
  display_name: string;
  age_range: string | null;
  location: string | null;
  profession: string | null;
  faith: string | null;
  onboarding_completed_at: string | null;
  current_expedition_id: string | null;
  character_title: string | null;
  character_summary: string | null;
  strengths: string[];
  weaknesses: string[];
  priorities: string[];
  growth_map: Json | null;
  recommended_brotherhood_slug: string | null;
  momentum: number;
  mind_score: number;
  body_score: number;
  spirit_score: number;
  streak_days: number;
  last_active_date: string | null;
  created_at: string;
  updated_at: string;
};

type AssessmentRow = {
  id: string;
  user_id: string;
  answers: Json;
  character_profile: Json;
  created_at: string;
};

type ExpeditionRow = {
  id: string;
  user_id: string;
  template_slug: string;
  title: string;
  description: string;
  pillar: string;
  status: string;
  why: string;
  started_at: string;
  completed_at: string | null;
};

type QuestRow = {
  id: string;
  user_id: string;
  expedition_id: string | null;
  title: string;
  description: string;
  kind: string;
  pillar: string;
  momentum_value: number;
  status: string;
  due_date: string | null;
  completed_at: string | null;
  proof: string | null;
  is_challenge_of_day: boolean;
  sort_order: number;
  created_at: string;
};

type MomentumEventRow = {
  id: string;
  user_id: string;
  quest_id: string | null;
  amount: number;
  reason: string;
  pillar: string | null;
  created_at: string;
};

type BrotherhoodRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  focus: string;
  profession_tag: string | null;
};

type BrotherhoodMemberRow = {
  brotherhood_id: string;
  user_id: string;
  joined_at: string;
};

type BrotherhoodPostRow = {
  id: string;
  brotherhood_id: string;
  user_id: string;
  author_name: string;
  kind: string;
  content: string;
  created_at: string;
};

type MentorMessageRow = {
  id: string;
  user_id: string;
  role: string;
  content: string;
  created_at: string;
};

type CouncilSessionRow = {
  id: string;
  user_id: string;
  challenge: string;
  response: Json;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & Pick<ProfileRow, "id" | "email">;
        Update: Partial<ProfileRow>;
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "profiles_current_expedition_id_fkey";
            columns: ["current_expedition_id"];
            isOneToOne: false;
            referencedRelation: "expeditions";
            referencedColumns: ["id"];
          },
        ];
      };
      assessments: {
        Row: AssessmentRow;
        Insert: Partial<AssessmentRow> & Pick<AssessmentRow, "user_id" | "answers" | "character_profile">;
        Update: Partial<AssessmentRow>;
        Relationships: [
          {
            foreignKeyName: "assessments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      expeditions: {
        Row: ExpeditionRow;
        Insert: Partial<ExpeditionRow> &
          Pick<ExpeditionRow, "user_id" | "template_slug" | "title" | "description" | "pillar">;
        Update: Partial<ExpeditionRow>;
        Relationships: [
          {
            foreignKeyName: "expeditions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      quests: {
        Row: QuestRow;
        Insert: Partial<QuestRow> &
          Pick<QuestRow, "user_id" | "title" | "description" | "kind" | "pillar" | "momentum_value">;
        Update: Partial<QuestRow>;
        Relationships: [
          {
            foreignKeyName: "quests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quests_expedition_id_fkey";
            columns: ["expedition_id"];
            isOneToOne: false;
            referencedRelation: "expeditions";
            referencedColumns: ["id"];
          },
        ];
      };
      momentum_events: {
        Row: MomentumEventRow;
        Insert: Partial<MomentumEventRow> & Pick<MomentumEventRow, "user_id" | "amount" | "reason">;
        Update: Partial<MomentumEventRow>;
        Relationships: [
          {
            foreignKeyName: "momentum_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "momentum_events_quest_id_fkey";
            columns: ["quest_id"];
            isOneToOne: false;
            referencedRelation: "quests";
            referencedColumns: ["id"];
          },
        ];
      };
      brotherhoods: {
        Row: BrotherhoodRow;
        Insert: Partial<BrotherhoodRow> & Pick<BrotherhoodRow, "slug" | "name" | "description" | "focus">;
        Update: Partial<BrotherhoodRow>;
        Relationships: [];
      };
      brotherhood_members: {
        Row: BrotherhoodMemberRow;
        Insert: Partial<BrotherhoodMemberRow> & Pick<BrotherhoodMemberRow, "brotherhood_id" | "user_id">;
        Update: Partial<BrotherhoodMemberRow>;
        Relationships: [
          {
            foreignKeyName: "brotherhood_members_brotherhood_id_fkey";
            columns: ["brotherhood_id"];
            isOneToOne: false;
            referencedRelation: "brotherhoods";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "brotherhood_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      brotherhood_posts: {
        Row: BrotherhoodPostRow;
        Insert: Partial<BrotherhoodPostRow> &
          Pick<BrotherhoodPostRow, "brotherhood_id" | "user_id" | "author_name" | "kind" | "content">;
        Update: Partial<BrotherhoodPostRow>;
        Relationships: [
          {
            foreignKeyName: "brotherhood_posts_brotherhood_id_fkey";
            columns: ["brotherhood_id"];
            isOneToOne: false;
            referencedRelation: "brotherhoods";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "brotherhood_posts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      mentor_messages: {
        Row: MentorMessageRow;
        Insert: Partial<MentorMessageRow> & Pick<MentorMessageRow, "user_id" | "role" | "content">;
        Update: Partial<MentorMessageRow>;
        Relationships: [
          {
            foreignKeyName: "mentor_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      council_sessions: {
        Row: CouncilSessionRow;
        Insert: Partial<CouncilSessionRow> & Pick<CouncilSessionRow, "user_id" | "challenge" | "response">;
        Update: Partial<CouncilSessionRow>;
        Relationships: [
          {
            foreignKeyName: "council_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      brotherhood_member_count: {
        Args: { p_brotherhood_id: string };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
