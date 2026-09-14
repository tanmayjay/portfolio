import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type NavigationItem = Tables<'navigation_items'>;

const FALLBACK_NAV: NavigationItem[] = [
  {
    id: 'fallback-about',
    label: 'About',
    href: '#about',
    item_type: 'anchor',
    display_order: 0,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-experience',
    label: 'Experience',
    href: '#experience',
    item_type: 'anchor',
    display_order: 1,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-projects',
    label: 'Projects',
    href: '#projects',
    item_type: 'anchor',
    display_order: 2,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-qualifications',
    label: 'Qualifications',
    href: '#qualifications',
    item_type: 'anchor',
    display_order: 3,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-skills',
    label: 'Skills',
    href: '#skills',
    item_type: 'anchor',
    display_order: 4,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-services',
    label: 'Services',
    href: '#services',
    item_type: 'anchor',
    display_order: 5,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-blog',
    label: 'Blog',
    href: '#blog',
    item_type: 'anchor',
    display_order: 6,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'fallback-cv',
    label: 'CV',
    href: '/cv',
    item_type: 'route',
    display_order: 7,
    is_visible: true,
    open_in_new_tab: false,
    created_at: '',
    updated_at: '',
  },
];

export async function getNavigationItems(): Promise<NavigationItem[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('navigation_items')
      .select('*')
      .eq('is_visible', true)
      .order('display_order', { ascending: true });

    if (error || !data || data.length === 0) return FALLBACK_NAV;
    return data;
  } catch {
    return FALLBACK_NAV;
  }
}
