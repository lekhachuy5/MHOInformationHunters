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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      adv_classes: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          name: NonNullable<Json>
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name: NonNullable<Json>
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name?: NonNullable<Json>
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      armor_piece_skills: {
        Row: {
          armor_piece_id: number
          created_at: string
          level: number
          skill_id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          armor_piece_id: number
          created_at?: string
          level?: number
          skill_id: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          armor_piece_id?: number
          created_at?: string
          level?: number
          skill_id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "armor_piece_skills_armor_piece_id_fkey"
            columns: ["armor_piece_id"]
            isOneToOne: false
            referencedRelation: "armor_pieces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "armor_piece_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "armor_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      armor_pieces: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          name: string
          rank: string | null
          set_name: string | null
          slot_id: number
          slug: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name: string
          rank?: string | null
          set_name?: string | null
          slot_id: number
          slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name?: string
          rank?: string | null
          set_name?: string | null
          slot_id?: number
          slug?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "armor_pieces_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "armor_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      armor_skills: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          description: Json | null
          id: number
          is_core: boolean
          is_set_skill: boolean
          max_level: number
          name: string
          slug: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          description?: Json | null
          id?: never
          is_core?: boolean
          is_set_skill?: boolean
          max_level?: number
          name: string
          slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          description?: Json | null
          id?: never
          is_core?: boolean
          is_set_skill?: boolean
          max_level?: number
          name?: string
          slug?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      armor_slots: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          name: NonNullable<Json>
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name: NonNullable<Json>
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name?: NonNullable<Json>
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      buddies: {
        Row: {
          attributes: NonNullable<Json>
          class_id: number | null
          created_at: string
          created_by: string | null
          effect: Json | null
          id: number
          name: string
          rarity_id: number | null
          slug: string
          tier_id: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          class_id?: number | null
          created_at?: string
          created_by?: string | null
          effect?: Json | null
          id?: never
          name: string
          rarity_id?: number | null
          slug: string
          tier_id?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          class_id?: number | null
          created_at?: string
          created_by?: string | null
          effect?: Json | null
          id?: never
          name?: string
          rarity_id?: number | null
          slug?: string
          tier_id?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buddies_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "adv_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buddies_rarity_id_fkey"
            columns: ["rarity_id"]
            isOneToOne: false
            referencedRelation: "rarities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buddies_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      build_armor: {
        Row: {
          armor_piece_id: number | null
          build_id: number
          created_at: string
          slot_id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          armor_piece_id?: number | null
          build_id: number
          created_at?: string
          slot_id: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          armor_piece_id?: number | null
          build_id?: number
          created_at?: string
          slot_id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "build_armor_armor_piece_id_fkey"
            columns: ["armor_piece_id"]
            isOneToOne: false
            referencedRelation: "armor_pieces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "build_armor_build_id_fkey"
            columns: ["build_id"]
            isOneToOne: false
            referencedRelation: "builds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "build_armor_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "armor_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      build_skills: {
        Row: {
          build_id: number
          created_at: string
          level: number | null
          ord: number
          skill_id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          build_id: number
          created_at?: string
          level?: number | null
          ord?: number
          skill_id: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          build_id?: number
          created_at?: string
          level?: number | null
          ord?: number
          skill_id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "build_skills_build_id_fkey"
            columns: ["build_id"]
            isOneToOne: false
            referencedRelation: "builds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "build_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "armor_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      build_visages: {
        Row: {
          build_id: number
          created_at: string
          is_inferred: boolean
          slot_id: number
          updated_at: string
          updated_by: string | null
          visage_id: number
        }
        ComputedFields: never
        Insert: {
          build_id: number
          created_at?: string
          is_inferred?: boolean
          slot_id: number
          updated_at?: string
          updated_by?: string | null
          visage_id: number
        }
        Update: {
          build_id?: number
          created_at?: string
          is_inferred?: boolean
          slot_id?: number
          updated_at?: string
          updated_by?: string | null
          visage_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "build_visages_build_id_fkey"
            columns: ["build_id"]
            isOneToOne: false
            referencedRelation: "builds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "build_visages_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "visage_slots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "build_visages_visage_id_fkey"
            columns: ["visage_id"]
            isOneToOne: false
            referencedRelation: "visages"
            referencedColumns: ["id"]
          },
        ]
      }
      builds: {
        Row: {
          attributes: NonNullable<Json>
          character_id: number
          created_at: string
          created_by: string | null
          element_id: number | null
          id: number
          is_inferred: boolean
          name: NonNullable<Json>
          ord: number
          rationale: Json | null
          slug: string
          source_id: number | null
          target: string
          updated_at: string
          updated_by: string | null
          valid_from_patch: number
          valid_to_patch: number | null
          weapon_id: number | null
          weapon_label: Json | null
          when_to_use: Json | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          character_id: number
          created_at?: string
          created_by?: string | null
          element_id?: number | null
          id?: never
          is_inferred?: boolean
          name: NonNullable<Json>
          ord?: number
          rationale?: Json | null
          slug: string
          source_id?: number | null
          target?: string
          updated_at?: string
          updated_by?: string | null
          valid_from_patch: number
          valid_to_patch?: number | null
          weapon_id?: number | null
          weapon_label?: Json | null
          when_to_use?: Json | null
        }
        Update: {
          attributes?: NonNullable<Json>
          character_id?: number
          created_at?: string
          created_by?: string | null
          element_id?: number | null
          id?: never
          is_inferred?: boolean
          name?: NonNullable<Json>
          ord?: number
          rationale?: Json | null
          slug?: string
          source_id?: number | null
          target?: string
          updated_at?: string
          updated_by?: string | null
          valid_from_patch?: number
          valid_to_patch?: number | null
          weapon_id?: number | null
          weapon_label?: Json | null
          when_to_use?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "builds_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_element_id_fkey"
            columns: ["element_id"]
            isOneToOne: false
            referencedRelation: "elements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "builds_weapon_id_fkey"
            columns: ["weapon_id"]
            isOneToOne: false
            referencedRelation: "weapons"
            referencedColumns: ["id"]
          },
        ]
      }
      change_proposals: {
        Row: {
          after: NonNullable<Json>
          applied_patch_id: number | null
          applied_target_id: number | null
          attributes: NonNullable<Json>
          before: Json | null
          character_id: number | null
          confidence: string
          created_at: string
          created_by: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          fingerprint: string
          id: number
          kind: string
          run_id: number | null
          sources: NonNullable<Json>
          status: string
          target_id: number | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          after: NonNullable<Json>
          applied_patch_id?: number | null
          applied_target_id?: number | null
          attributes?: NonNullable<Json>
          before?: Json | null
          character_id?: number | null
          confidence?: string
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          fingerprint: string
          id?: never
          kind: string
          run_id?: number | null
          sources?: NonNullable<Json>
          status?: string
          target_id?: number | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          after?: NonNullable<Json>
          applied_patch_id?: number | null
          applied_target_id?: number | null
          attributes?: NonNullable<Json>
          before?: Json | null
          character_id?: number | null
          confidence?: string
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          fingerprint?: string
          id?: never
          kind?: string
          run_id?: number | null
          sources?: NonNullable<Json>
          status?: string
          target_id?: number | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "change_proposals_applied_patch_id_fkey"
            columns: ["applied_patch_id"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_proposals_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_proposals_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "sync_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      character_buddies: {
        Row: {
          buddy_id: number
          character_id: number
          created_at: string
          note: Json | null
          ord: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          buddy_id: number
          character_id: number
          created_at?: string
          note?: Json | null
          ord?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          buddy_id?: number
          character_id?: number
          created_at?: string
          note?: Json | null
          ord?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "character_buddies_buddy_id_fkey"
            columns: ["buddy_id"]
            isOneToOne: false
            referencedRelation: "buddies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_buddies_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_tiers: {
        Row: {
          attributes: NonNullable<Json>
          character_id: number
          created_at: string
          created_by: string | null
          id: number
          note: Json | null
          source_id: number | null
          tier_id: number
          updated_at: string
          updated_by: string | null
          valid_from_patch: number
          valid_to_patch: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          character_id: number
          created_at?: string
          created_by?: string | null
          id?: never
          note?: Json | null
          source_id?: number | null
          tier_id: number
          updated_at?: string
          updated_by?: string | null
          valid_from_patch: number
          valid_to_patch?: number | null
        }
        Update: {
          attributes?: NonNullable<Json>
          character_id?: number
          created_at?: string
          created_by?: string | null
          id?: never
          note?: Json | null
          source_id?: number | null
          tier_id?: number
          updated_at?: string
          updated_by?: string | null
          valid_from_patch?: number
          valid_to_patch?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "character_tiers_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_tiers_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_tiers_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "tiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_tiers_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_tiers_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_tiers_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_tiers_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
        ]
      }
      characters: {
        Row: {
          attributes: NonNullable<Json>
          class_id: number
          class_note: Json | null
          created_at: string
          created_by: string | null
          element_id: number
          equip_note: Json | null
          id: number
          insight_note: Json | null
          is_hidden: boolean
          is_protagonist: boolean
          name: string
          obtain_note: Json | null
          rarity_id: number
          release_patch_id: number | null
          slug: string
          sort: number
          summary: NonNullable<Json>
          updated_at: string
          updated_by: string | null
          weapon_type_id: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          class_id: number
          class_note?: Json | null
          created_at?: string
          created_by?: string | null
          element_id: number
          equip_note?: Json | null
          id?: never
          insight_note?: Json | null
          is_hidden?: boolean
          is_protagonist?: boolean
          name: string
          obtain_note?: Json | null
          rarity_id: number
          release_patch_id?: number | null
          slug: string
          sort?: number
          summary: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          weapon_type_id?: number | null
        }
        Update: {
          attributes?: NonNullable<Json>
          class_id?: number
          class_note?: Json | null
          created_at?: string
          created_by?: string | null
          element_id?: number
          equip_note?: Json | null
          id?: never
          insight_note?: Json | null
          is_hidden?: boolean
          is_protagonist?: boolean
          name?: string
          obtain_note?: Json | null
          rarity_id?: number
          release_patch_id?: number | null
          slug?: string
          sort?: number
          summary?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          weapon_type_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "characters_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "adv_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_element_id_fkey"
            columns: ["element_id"]
            isOneToOne: false
            referencedRelation: "elements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_rarity_id_fkey"
            columns: ["rarity_id"]
            isOneToOne: false
            referencedRelation: "rarities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_release_patch_id_fkey"
            columns: ["release_patch_id"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_release_patch_id_fkey"
            columns: ["release_patch_id"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_weapon_type_id_fkey"
            columns: ["weapon_type_id"]
            isOneToOne: false
            referencedRelation: "weapon_types"
            referencedColumns: ["id"]
          },
        ]
      }
      elements: {
        Row: {
          attributes: NonNullable<Json>
          color: string
          color_light: string
          created_at: string
          created_by: string | null
          id: number
          name: NonNullable<Json>
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          color: string
          color_light: string
          created_at?: string
          created_by?: string | null
          id?: never
          name: NonNullable<Json>
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          color?: string
          color_light?: string
          created_at?: string
          created_by?: string | null
          id?: never
          name?: NonNullable<Json>
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      game_patches: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          notes: Json | null
          ord: number
          published_at: string | null
          released_on: string | null
          season: string | null
          status: Database["public"]["Enums"]["patch_status"]
          title: Json | null
          updated_at: string
          updated_by: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          notes?: Json | null
          ord: number
          published_at?: string | null
          released_on?: string | null
          season?: string | null
          status?: Database["public"]["Enums"]["patch_status"]
          title?: Json | null
          updated_at?: string
          updated_by?: string | null
          version: string
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          notes?: Json | null
          ord?: number
          published_at?: string | null
          released_on?: string | null
          season?: string | null
          status?: Database["public"]["Enums"]["patch_status"]
          title?: Json | null
          updated_at?: string
          updated_by?: string | null
          version?: string
        }
        Relationships: []
      }
      kit_entries: {
        Row: {
          attributes: NonNullable<Json>
          body: NonNullable<Json>
          character_id: number
          created_at: string
          created_by: string | null
          id: number
          kind: string
          ord: number
          title: NonNullable<Json>
          updated_at: string
          updated_by: string | null
          valid_from_patch: number
          valid_to_patch: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          body: NonNullable<Json>
          character_id: number
          created_at?: string
          created_by?: string | null
          id?: never
          kind?: string
          ord?: number
          title: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          valid_from_patch: number
          valid_to_patch?: number | null
        }
        Update: {
          attributes?: NonNullable<Json>
          body?: NonNullable<Json>
          character_id?: number
          created_at?: string
          created_by?: string | null
          id?: never
          kind?: string
          ord?: number
          title?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          valid_from_patch?: number
          valid_to_patch?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kit_entries_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_entries_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_entries_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_entries_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_entries_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          is_disabled: boolean
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          is_disabled?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          is_disabled?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      rarities: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      sources: {
        Row: {
          as_of: string | null
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          slug: string
          title: string
          updated_at: string
          updated_by: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          slug: string
          title: string
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Update: {
          as_of?: string | null
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          slug?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Relationships: []
      }
      sync_runs: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          error: string | null
          finished_at: string | null
          id: number
          started_at: string
          status: string
          summary: NonNullable<Json>
          triggered_by: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          id?: never
          started_at?: string
          status?: string
          summary?: NonNullable<Json>
          triggered_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          id?: never
          started_at?: string
          status?: string
          summary?: NonNullable<Json>
          triggered_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          character_id: number | null
          created_at: string
          is_main: boolean
          note: Json | null
          slot: number
          team_id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          character_id?: number | null
          created_at?: string
          is_main?: boolean
          note?: Json | null
          slot: number
          team_id: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          character_id?: number | null
          created_at?: string
          is_main?: boolean
          note?: Json | null
          slot?: number
          team_id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_members_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          element_id: number
          id: number
          is_f2p: boolean
          name: NonNullable<Json>
          note: Json | null
          ord: number
          slug: string
          swaps: Json | null
          updated_at: string
          updated_by: string | null
          valid_from_patch: number
          valid_to_patch: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          element_id: number
          id?: never
          is_f2p?: boolean
          name: NonNullable<Json>
          note?: Json | null
          ord?: number
          slug: string
          swaps?: Json | null
          updated_at?: string
          updated_by?: string | null
          valid_from_patch: number
          valid_to_patch?: number | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          element_id?: number
          id?: never
          is_f2p?: boolean
          name?: NonNullable<Json>
          note?: Json | null
          ord?: number
          slug?: string
          swaps?: Json | null
          updated_at?: string
          updated_by?: string | null
          valid_from_patch?: number
          valid_to_patch?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "teams_element_id_fkey"
            columns: ["element_id"]
            isOneToOne: false
            referencedRelation: "elements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_valid_from_patch_fkey"
            columns: ["valid_from_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "current_patch"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_valid_to_patch_fkey"
            columns: ["valid_to_patch"]
            isOneToOne: false
            referencedRelation: "game_patches"
            referencedColumns: ["id"]
          },
        ]
      }
      tiers: {
        Row: {
          attributes: NonNullable<Json>
          color: string
          created_at: string
          created_by: string | null
          id: number
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          color: string
          created_at?: string
          created_by?: string | null
          id?: never
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          color?: string
          created_at?: string
          created_by?: string | null
          id?: never
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      visage_slots: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          name: NonNullable<Json>
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name: NonNullable<Json>
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name?: NonNullable<Json>
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      visages: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: number
          name: string
          note: Json | null
          season: string | null
          slot_id: number
          slug: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name: string
          note?: Json | null
          season?: string | null
          slot_id: number
          slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: never
          name?: string
          note?: Json | null
          season?: string | null
          slot_id?: number
          slug?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visages_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "visage_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      weapon_types: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          glyph: string | null
          id: number
          name: NonNullable<Json>
          slug: string
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          glyph?: string | null
          id?: never
          name: NonNullable<Json>
          slug: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          glyph?: string | null
          id?: never
          name?: NonNullable<Json>
          slug?: string
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      weapons: {
        Row: {
          affinity: number | null
          attack: number | null
          attributes: NonNullable<Json>
          created_at: string
          created_by: string | null
          element_id: number | null
          element_value: number | null
          id: number
          name: string
          rank: string | null
          sharpness: string | null
          slug: string
          updated_at: string
          updated_by: string | null
          weapon_type_id: number
        }
        ComputedFields: never
        Insert: {
          affinity?: number | null
          attack?: number | null
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          element_id?: number | null
          element_value?: number | null
          id?: never
          name: string
          rank?: string | null
          sharpness?: string | null
          slug: string
          updated_at?: string
          updated_by?: string | null
          weapon_type_id: number
        }
        Update: {
          affinity?: number | null
          attack?: number | null
          attributes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          element_id?: number | null
          element_value?: number | null
          id?: never
          name?: string
          rank?: string | null
          sharpness?: string | null
          slug?: string
          updated_at?: string
          updated_by?: string | null
          weapon_type_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "weapons_element_id_fkey"
            columns: ["element_id"]
            isOneToOne: false
            referencedRelation: "elements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weapons_weapon_type_id_fkey"
            columns: ["weapon_type_id"]
            isOneToOne: false
            referencedRelation: "weapon_types"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      audit_log: {
        Row: {
          action: Database["public"]["Enums"]["audit_action"] | null
          actor: string | null
          actor_name: string | null
          at: string | null
          changed_fields: string[] | null
          character_id: number | null
          id: number | null
          new_data: Json | null
          old_data: Json | null
          patch_id: number | null
          patch_version: string | null
          reason: string | null
          row_key: Json | null
          table_name: string | null
          tx_id: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      current_patch: {
        Row: {
          attributes: Json | null
          created_at: string | null
          created_by: string | null
          id: number | null
          notes: Json | null
          ord: number | null
          published_at: string | null
          released_on: string | null
          season: string | null
          status: Database["public"]["Enums"]["patch_status"] | null
          title: Json | null
          updated_at: string | null
          updated_by: string | null
          version: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _ensure_armor: { Args: { p_name: string; p_slot: string }; Returns: number }
      _ensure_skill: { Args: { p_is_set?: boolean; p_name: string }; Returns: number }
      _ensure_weapon: {
        Args: { p_default_type: string; p_weapon: Json }
        Returns: number
      }
      apply_proposal: { Args: { p_id: number; p_patch_id: number }; Returns: Json }
      _attach_updated_at: { Args: { tbl: unknown }; Returns: undefined }
      _build_json: { Args: { p_build_id: number }; Returns: Json }
      _check_conflict: {
        Args: { p_expected: string; p_id: number; p_table: string }
        Returns: undefined
      }
      _element_json: { Args: { p_id: number }; Returns: Json }
      app_current_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      can_read_patched: { Args: { p_from: number }; Returns: boolean }
      can_write_patched: { Args: { p_from: number }; Returns: boolean }
      character_last_change: { Args: { p_character_id: number }; Returns: Json }
      create_patch: {
        Args: {
          p_notes?: Json
          p_ord: number
          p_season?: string
          p_title?: Json
          p_version: string
        }
        Returns: number
      }
      fork_for_patch: {
        Args: { p_patch_id: number; p_row_id: number; p_table: string }
        Returns: number
      }
      get_character_profile: {
        Args: { p_patch?: string; p_slug: string }
        Returns: Json
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_editor: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_i18n: { Args: { value: Json }; Returns: boolean }
      list_characters: {
        Args: { p_patch?: string }
        Returns: {
          adv_class: string
          class_name: Json
          element: string
          element_color: string
          element_color_light: string
          element_name: Json
          id: number
          is_protagonist: boolean
          name: string
          rarity: string
          slug: string
          sort: number
          summary: Json
          tier: string
          tier_color: string
          tier_sort: number
          weapon_glyph: string
          weapon_name: Json
          weapon_type: string
        }[]
      }
      list_teams_for: {
        Args: { p_patch?: string; p_slug?: string }
        Returns: Json
      }
      patch_changes: { Args: { p_version: string }; Returns: Json }
      patch_is_draft: { Args: { p_id: number }; Returns: boolean }
      patch_ord: { Args: { p_id: number }; Returns: number }
      profile_display_name: { Args: { p_user: string }; Returns: string }
      publish_patch: { Args: { p_patch_id: number }; Returns: undefined }
      resolve_patch: { Args: { p_patch?: string }; Returns: number }
      revert_change: { Args: { p_log_id: number }; Returns: Json }
      revert_transaction: { Args: { p_tx_id: number }; Returns: Json }
      reject_proposal: {
        Args: { p_id: number; p_note?: string }
        Returns: undefined
      }
      save_build: { Args: { payload: Json }; Returns: Json }
      save_team: { Args: { payload: Json }; Returns: Json }
      slugify: { Args: { value: string }; Returns: string }
      visible_at: {
        Args: { from_id: number; patch_id: number; to_id: number }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "viewer" | "editor" | "admin"
      audit_action: "INSERT" | "UPDATE" | "DELETE"
      patch_status: "draft" | "published" | "archived"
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
      app_role: ["viewer", "editor", "admin"],
      audit_action: ["INSERT", "UPDATE", "DELETE"],
      patch_status: ["draft", "published", "archived"],
    },
  },
} as const
