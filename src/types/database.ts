export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          slug: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      certifications: {
        Row: {
          created_at: string;
          credential_id: string | null;
          credential_url: string | null;
          description: string | null;
          display_order: number;
          expiry_date: string | null;
          id: string;
          issue_date: string | null;
          issuer: string | null;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          credential_id?: string | null;
          credential_url?: string | null;
          description?: string | null;
          display_order?: number;
          expiry_date?: string | null;
          id?: string;
          issue_date?: string | null;
          issuer?: string | null;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          credential_id?: string | null;
          credential_url?: string | null;
          description?: string | null;
          display_order?: number;
          expiry_date?: string | null;
          id?: string;
          issue_date?: string | null;
          issuer?: string | null;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          message: string;
          name: string;
          status: string;
          subject: string | null;
        };
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          message: string;
          name: string;
          status?: string;
          subject?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          message?: string;
          name?: string;
          status?: string;
          subject?: string | null;
        };
        Relationships: [];
      };
      cv_settings: {
        Row: {
          id: string;
          is_indexable: boolean;
          pdf_storage_path: string | null;
          pdf_url: string | null;
          professional_summary: string | null;
          seo_description: string | null;
          seo_title: string | null;
          subtitle: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          is_indexable?: boolean;
          pdf_storage_path?: string | null;
          pdf_url?: string | null;
          professional_summary?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          subtitle?: string | null;
          title?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          is_indexable?: boolean;
          pdf_storage_path?: string | null;
          pdf_url?: string | null;
          professional_summary?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          subtitle?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      education: {
        Row: {
          created_at: string;
          degree: string;
          description: string | null;
          display_order: number;
          end_date: string | null;
          field: string | null;
          gpa: number | null;
          gpa_scale: number | null;
          id: string;
          institution: string;
          institution_url: string | null;
          location: string | null;
          logo_url: string | null;
          start_date: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          degree: string;
          description?: string | null;
          display_order?: number;
          end_date?: string | null;
          field?: string | null;
          gpa?: number | null;
          gpa_scale?: number | null;
          id?: string;
          institution: string;
          institution_url?: string | null;
          location?: string | null;
          logo_url?: string | null;
          start_date?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          degree?: string;
          description?: string | null;
          display_order?: number;
          end_date?: string | null;
          field?: string | null;
          gpa?: number | null;
          gpa_scale?: number | null;
          id?: string;
          institution?: string;
          institution_url?: string | null;
          location?: string | null;
          logo_url?: string | null;
          start_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      education_skills: {
        Row: {
          education_id: string;
          skill_id: string;
        };
        Insert: {
          education_id: string;
          skill_id: string;
        };
        Update: {
          education_id?: string;
          skill_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'education_skills_education_id_fkey';
            columns: ['education_id'];
            isOneToOne: false;
            referencedRelation: 'education';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'education_skills_skill_id_fkey';
            columns: ['skill_id'];
            isOneToOne: false;
            referencedRelation: 'skills';
            referencedColumns: ['id'];
          },
        ];
      };
      email_settings: {
        Row: {
          enabled: boolean;
          from_email: string | null;
          from_name: string | null;
          id: string;
          notify_email: string | null;
          smtp_host: string | null;
          smtp_pass: string | null;
          smtp_port: number;
          smtp_secure: boolean;
          smtp_user: string | null;
          updated_at: string;
        };
        Insert: {
          enabled?: boolean;
          from_email?: string | null;
          from_name?: string | null;
          id?: string;
          notify_email?: string | null;
          smtp_host?: string | null;
          smtp_pass?: string | null;
          smtp_port?: number;
          smtp_secure?: boolean;
          smtp_user?: string | null;
          updated_at?: string;
        };
        Update: {
          enabled?: boolean;
          from_email?: string | null;
          from_name?: string | null;
          id?: string;
          notify_email?: string | null;
          smtp_host?: string | null;
          smtp_pass?: string | null;
          smtp_port?: number;
          smtp_secure?: boolean;
          smtp_user?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      experiences: {
        Row: {
          company: string;
          company_logo_url: string | null;
          company_url: string | null;
          created_at: string;
          description: string | null;
          display_order: number;
          employment_type: string | null;
          end_date: string | null;
          id: string;
          is_current: boolean;
          location: string | null;
          position: string;
          product_name: string | null;
          product_url: string | null;
          start_date: string;
          summary: string | null;
          team_name: string | null;
          team_url: string | null;
          updated_at: string;
        };
        Insert: {
          company: string;
          company_logo_url?: string | null;
          company_url?: string | null;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          employment_type?: string | null;
          end_date?: string | null;
          id?: string;
          is_current?: boolean;
          location?: string | null;
          position: string;
          product_name?: string | null;
          product_url?: string | null;
          start_date: string;
          summary?: string | null;
          team_name?: string | null;
          team_url?: string | null;
          updated_at?: string;
        };
        Update: {
          company?: string;
          company_logo_url?: string | null;
          company_url?: string | null;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          employment_type?: string | null;
          end_date?: string | null;
          id?: string;
          is_current?: boolean;
          location?: string | null;
          position?: string;
          product_name?: string | null;
          product_url?: string | null;
          start_date?: string;
          summary?: string | null;
          team_name?: string | null;
          team_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      experience_skills: {
        Row: {
          experience_id: string;
          skill_id: string;
        };
        Insert: {
          experience_id: string;
          skill_id: string;
        };
        Update: {
          experience_id?: string;
          skill_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'experience_skills_experience_id_fkey';
            columns: ['experience_id'];
            isOneToOne: false;
            referencedRelation: 'experiences';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'experience_skills_skill_id_fkey';
            columns: ['skill_id'];
            isOneToOne: false;
            referencedRelation: 'skills';
            referencedColumns: ['id'];
          },
        ];
      };
      integrations: {
        Row: {
          created_at: string;
          id: string;
          is_connected: boolean;
          provider: string;
          settings: Json;
          token_cipher: string | null;
          updated_at: string;
          username: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_connected?: boolean;
          provider: string;
          settings?: Json;
          token_cipher?: string | null;
          updated_at?: string;
          username?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_connected?: boolean;
          provider?: string;
          settings?: Json;
          token_cipher?: string | null;
          updated_at?: string;
          username?: string | null;
        };
        Relationships: [];
      };
      navigation_items: {
        Row: {
          created_at: string;
          display_order: number;
          href: string;
          id: string;
          is_visible: boolean;
          item_type: string;
          label: string;
          open_in_new_tab: boolean;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_order?: number;
          href: string;
          id?: string;
          is_visible?: boolean;
          item_type?: string;
          label: string;
          open_in_new_tab?: boolean;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_order?: number;
          href?: string;
          id?: string;
          is_visible?: boolean;
          item_type?: string;
          label?: string;
          open_in_new_tab?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      post_categories: {
        Row: {
          category_id: string;
          post_id: string;
        };
        Insert: {
          category_id: string;
          post_id: string;
        };
        Update: {
          category_id?: string;
          post_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'post_categories_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'post_categories_post_id_fkey';
            columns: ['post_id'];
            isOneToOne: false;
            referencedRelation: 'posts';
            referencedColumns: ['id'];
          },
        ];
      };
      post_tags: {
        Row: {
          post_id: string;
          tag_id: string;
        };
        Insert: {
          post_id: string;
          tag_id: string;
        };
        Update: {
          post_id?: string;
          tag_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'post_tags_post_id_fkey';
            columns: ['post_id'];
            isOneToOne: false;
            referencedRelation: 'posts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'post_tags_tag_id_fkey';
            columns: ['tag_id'];
            isOneToOne: false;
            referencedRelation: 'tags';
            referencedColumns: ['id'];
          },
        ];
      };
      post_upvotes: {
        Row: {
          created_at: string;
          id: string;
          post_id: string;
          voter_hash: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          post_id: string;
          voter_hash: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          post_id?: string;
          voter_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'post_upvotes_post_id_fkey';
            columns: ['post_id'];
            isOneToOne: false;
            referencedRelation: 'posts';
            referencedColumns: ['id'];
          },
        ];
      };
      posts: {
        Row: {
          canonical_url: string | null;
          card_filename: string | null;
          content: string | null;
          created_at: string;
          excerpt: string | null;
          featured_image_url: string | null;
          id: string;
          og_image_url: string | null;
          published_at: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          show_image: boolean;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          canonical_url?: string | null;
          card_filename?: string | null;
          content?: string | null;
          created_at?: string;
          excerpt?: string | null;
          featured_image_url?: string | null;
          id?: string;
          og_image_url?: string | null;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          show_image?: boolean;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          canonical_url?: string | null;
          card_filename?: string | null;
          content?: string | null;
          created_at?: string;
          excerpt?: string | null;
          featured_image_url?: string | null;
          id?: string;
          og_image_url?: string | null;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          show_image?: boolean;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          card_filename: string | null;
          created_at: string;
          cta_label: string | null;
          cta_url: string | null;
          description: string | null;
          display_order: number;
          id: string;
          image_url: string | null;
          is_featured: boolean;
          slug: string;
          show_image: boolean;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          card_filename?: string | null;
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_url?: string | null;
          is_featured?: boolean;
          slug: string;
          show_image?: boolean;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          card_filename?: string | null;
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_url?: string | null;
          is_featured?: boolean;
          slug?: string;
          show_image?: boolean;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          about_heading: string | null;
          bio: string | null;
          buymeacoffee_url: string | null;
          created_at: string;
          devto_url: string | null;
          display_name: string | null;
          dribbble_url: string | null;
          email: string | null;
          facebook_url: string | null;
          fiverr_url: string | null;
          freelancer_url: string | null;
          github_url: string | null;
          github_sponsors_url: string | null;
          headline: string | null;
          id: string;
          instagram_url: string | null;
          linkedin_url: string | null;
          location: string | null;
          medium_url: string | null;
          name: string;
          nickname: string | null;
          patreon_url: string | null;
          phone: string | null;
          profile_image_storage_path: string | null;
          profile_image_url: string | null;
          qr_enabled: boolean;
          qr_image_storage_path: string | null;
          qr_image_url: string | null;
          resume_url: string | null;
          short_bio: string | null;
          stackoverflow_url: string | null;
          contact_widget_enabled: boolean;
          taplink_url: string | null;
          twitter_url: string | null;
          updated_at: string;
          upwork_url: string | null;
          website_url: string | null;
          wordpress_url: string | null;
          youtube_url: string | null;
        };
        Insert: {
          about_heading?: string | null;
          bio?: string | null;
          buymeacoffee_url?: string | null;
          created_at?: string;
          devto_url?: string | null;
          display_name?: string | null;
          dribbble_url?: string | null;
          email?: string | null;
          facebook_url?: string | null;
          fiverr_url?: string | null;
          freelancer_url?: string | null;
          github_url?: string | null;
          github_sponsors_url?: string | null;
          headline?: string | null;
          id?: string;
          instagram_url?: string | null;
          linkedin_url?: string | null;
          location?: string | null;
          medium_url?: string | null;
          name: string;
          nickname?: string | null;
          patreon_url?: string | null;
          phone?: string | null;
          profile_image_storage_path?: string | null;
          profile_image_url?: string | null;
          qr_enabled?: boolean;
          qr_image_storage_path?: string | null;
          qr_image_url?: string | null;
          resume_url?: string | null;
          short_bio?: string | null;
          stackoverflow_url?: string | null;
          contact_widget_enabled?: boolean;
          taplink_url?: string | null;
          twitter_url?: string | null;
          updated_at?: string;
          upwork_url?: string | null;
          website_url?: string | null;
          wordpress_url?: string | null;
          youtube_url?: string | null;
        };
        Update: {
          about_heading?: string | null;
          bio?: string | null;
          buymeacoffee_url?: string | null;
          created_at?: string;
          devto_url?: string | null;
          display_name?: string | null;
          dribbble_url?: string | null;
          email?: string | null;
          facebook_url?: string | null;
          fiverr_url?: string | null;
          freelancer_url?: string | null;
          github_url?: string | null;
          github_sponsors_url?: string | null;
          headline?: string | null;
          id?: string;
          instagram_url?: string | null;
          linkedin_url?: string | null;
          location?: string | null;
          medium_url?: string | null;
          name?: string;
          nickname?: string | null;
          patreon_url?: string | null;
          phone?: string | null;
          profile_image_storage_path?: string | null;
          profile_image_url?: string | null;
          qr_enabled?: boolean;
          qr_image_storage_path?: string | null;
          qr_image_url?: string | null;
          resume_url?: string | null;
          short_bio?: string | null;
          stackoverflow_url?: string | null;
          contact_widget_enabled?: boolean;
          taplink_url?: string | null;
          twitter_url?: string | null;
          updated_at?: string;
          upwork_url?: string | null;
          website_url?: string | null;
          wordpress_url?: string | null;
          youtube_url?: string | null;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          associated_with: string | null;
          card_filename: string | null;
          created_at: string;
          description: string | null;
          display_order: number;
          end_date: string | null;
          github_url: string | null;
          id: string;
          image_url: string | null;
          is_featured: boolean;
          live_url: string | null;
          project_url: string | null;
          short_description: string | null;
          slug: string;
          show_image: boolean;
          start_date: string | null;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          associated_with?: string | null;
          card_filename?: string | null;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          end_date?: string | null;
          github_url?: string | null;
          id?: string;
          image_url?: string | null;
          is_featured?: boolean;
          live_url?: string | null;
          project_url?: string | null;
          short_description?: string | null;
          slug: string;
          show_image?: boolean;
          start_date?: string | null;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          associated_with?: string | null;
          card_filename?: string | null;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          end_date?: string | null;
          github_url?: string | null;
          id?: string;
          image_url?: string | null;
          is_featured?: boolean;
          live_url?: string | null;
          project_url?: string | null;
          short_description?: string | null;
          slug?: string;
          show_image?: boolean;
          start_date?: string | null;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      project_skills: {
        Row: {
          project_id: string;
          skill_id: string;
        };
        Insert: {
          project_id: string;
          skill_id: string;
        };
        Update: {
          project_id?: string;
          skill_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'project_skills_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_skills_skill_id_fkey';
            columns: ['skill_id'];
            isOneToOne: false;
            referencedRelation: 'skills';
            referencedColumns: ['id'];
          },
        ];
      };
      services: {
        Row: {
          card_filename: string | null;
          created_at: string;
          cta_label: string | null;
          cta_url: string | null;
          description: string | null;
          display_order: number;
          id: string;
          image_url: string | null;
          is_featured: boolean;
          is_visible: boolean;
          slug: string;
          show_image: boolean;
          title: string;
          updated_at: string;
        };
        Insert: {
          card_filename?: string | null;
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_url?: string | null;
          is_featured?: boolean;
          is_visible?: boolean;
          slug: string;
          show_image?: boolean;
          title: string;
          updated_at?: string;
        };
        Update: {
          card_filename?: string | null;
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          description?: string | null;
          display_order?: number;
          id?: string;
          image_url?: string | null;
          is_featured?: boolean;
          is_visible?: boolean;
          slug?: string;
          show_image?: boolean;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      service_skills: {
        Row: {
          service_id: string;
          skill_id: string;
        };
        Insert: {
          service_id: string;
          skill_id: string;
        };
        Update: {
          service_id?: string;
          skill_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'service_skills_service_id_fkey';
            columns: ['service_id'];
            isOneToOne: false;
            referencedRelation: 'services';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'service_skills_skill_id_fkey';
            columns: ['skill_id'];
            isOneToOne: false;
            referencedRelation: 'skills';
            referencedColumns: ['id'];
          },
        ];
      };
      site_settings: {
        Row: {
          cover_image_storage_path: string | null;
          cover_image_url: string | null;
          default_og_image_url: string | null;
          default_seo_description: string | null;
          default_seo_title: string | null;
          favicon_url: string | null;
          header_brand_mode: string;
          header_title_font: string;
          hero_quotes: string[] | null;
          id: string;
          logo_url: string | null;
          show_cover: boolean;
          show_terminal: boolean;
          site_description: string | null;
          site_name: string;
          terminal_commands: Json | null;
          terminal_user: string | null;
          updated_at: string;
        };
        Insert: {
          cover_image_storage_path?: string | null;
          cover_image_url?: string | null;
          default_og_image_url?: string | null;
          default_seo_description?: string | null;
          default_seo_title?: string | null;
          favicon_url?: string | null;
          header_brand_mode?: string;
          header_title_font?: string;
          hero_quotes?: string[] | null;
          id?: string;
          logo_url?: string | null;
          show_cover?: boolean;
          show_terminal?: boolean;
          site_description?: string | null;
          site_name?: string;
          terminal_commands?: Json | null;
          terminal_user?: string | null;
          updated_at?: string;
        };
        Update: {
          cover_image_storage_path?: string | null;
          cover_image_url?: string | null;
          default_og_image_url?: string | null;
          default_seo_description?: string | null;
          default_seo_title?: string | null;
          favicon_url?: string | null;
          header_brand_mode?: string;
          header_title_font?: string;
          hero_quotes?: string[] | null;
          id?: string;
          logo_url?: string | null;
          show_cover?: boolean;
          show_terminal?: boolean;
          site_description?: string | null;
          site_name?: string;
          terminal_commands?: Json | null;
          terminal_user?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      skill_categories: {
        Row: {
          created_at: string;
          display_order: number;
          label: string;
          slug: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_order?: number;
          label: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_order?: number;
          label?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      skills: {
        Row: {
          category: string;
          created_at: string;
          description: string | null;
          display_order: number;
          icon: string | null;
          id: string;
          is_featured: boolean;
          name: string;
          updated_at: string;
          years_experience: number | null;
        };
        Insert: {
          category?: string;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          icon?: string | null;
          id?: string;
          is_featured?: boolean;
          name: string;
          updated_at?: string;
          years_experience?: number | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string | null;
          display_order?: number;
          icon?: string | null;
          id?: string;
          is_featured?: boolean;
          name?: string;
          updated_at?: string;
          years_experience?: number | null;
        };
        Relationships: [];
      };
      tags: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          slug: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      theme_settings: {
        Row: {
          accent_about: string;
          accent_blog: string;
          accent_education: string;
          accent_experience: string;
          accent_products: string;
          accent_services: string;
          area: string;
          bg: string;
          bg_base: string;
          bg_card: string;
          bg_raised: string;
          border: string;
          cta_green: string;
          id: string;
          text: string;
          text_dim: string;
          text_faint: string;
          text_muted: string;
          updated_at: string;
        };
        Insert: {
          accent_about?: string;
          accent_blog?: string;
          accent_education?: string;
          accent_experience?: string;
          accent_products?: string;
          accent_services?: string;
          area?: string;
          bg?: string;
          bg_base?: string;
          bg_card?: string;
          bg_raised?: string;
          border?: string;
          cta_green?: string;
          id?: string;
          text?: string;
          text_dim?: string;
          text_faint?: string;
          text_muted?: string;
          updated_at?: string;
        };
        Update: {
          accent_about?: string;
          accent_blog?: string;
          accent_education?: string;
          accent_experience?: string;
          accent_products?: string;
          accent_services?: string;
          area?: string;
          bg?: string;
          bg_base?: string;
          bg_card?: string;
          bg_raised?: string;
          border?: string;
          cta_green?: string;
          id?: string;
          text?: string;
          text_dim?: string;
          text_faint?: string;
          text_muted?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      github_display_settings: {
        Row: {
          id: string;
          show_section: boolean;
          show_pinned: boolean;
          show_recent: boolean;
          show_top: boolean;
          show_heatmap: boolean;
          show_languages: boolean;
          show_pull_requests: boolean;
          show_activity: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          show_section?: boolean;
          show_pinned?: boolean;
          show_recent?: boolean;
          show_top?: boolean;
          show_heatmap?: boolean;
          show_languages?: boolean;
          show_pull_requests?: boolean;
          show_activity?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          show_section?: boolean;
          show_pinned?: boolean;
          show_recent?: boolean;
          show_top?: boolean;
          show_heatmap?: boolean;
          show_languages?: boolean;
          show_pull_requests?: boolean;
          show_activity?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      clear_integration_secret: {
        Args: { p_provider: string };
        Returns: undefined;
      };
      get_integration_secret: {
        Args: { p_provider: string; p_key: string };
        Returns: string;
      };
      set_integration_secret: {
        Args: { p_provider: string; p_username: string; p_token: string; p_key: string };
        Returns: undefined;
      };
      post_upvote_counts: {
        Args: { pids: string[] };
        Returns: { post_id: string; upvotes: number }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
