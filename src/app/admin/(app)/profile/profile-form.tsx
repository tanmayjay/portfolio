'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Profile } from '@/lib/data/profile';

type State = { error: string | null };

export function ProfileForm({ profile, action }: { profile?: Profile | null; action: (prevState: State, formData: FormData) => Promise<State> }) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-xs text-text-faint">Name *</label>
        <Input id="name" name="name" required defaultValue={profile?.name ?? ''} />
      </div>
      <div>
        <label htmlFor="headline" className="mb-1 block text-xs text-text-faint">Headline</label>
        <Input id="headline" name="headline" defaultValue={profile?.headline ?? ''} />
      </div>
      <div>
        <label htmlFor="short_bio" className="mb-1 block text-xs text-text-faint">Short bio</label>
        <Textarea id="short_bio" name="short_bio" rows={2} defaultValue={profile?.short_bio ?? ''} />
      </div>
      <div>
        <label htmlFor="bio" className="mb-1 block text-xs text-text-faint">Bio</label>
        <Textarea id="bio" name="bio" rows={5} defaultValue={profile?.bio ?? ''} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="mb-1 block text-xs text-text-faint">Email</label>
          <Input id="email" name="email" type="email" defaultValue={profile?.email ?? ''} />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1 block text-xs text-text-faint">Phone</label>
          <Input id="phone" name="phone" defaultValue={profile?.phone ?? ''} />
        </div>
      </div>
      <div>
        <label htmlFor="location" className="mb-1 block text-xs text-text-faint">Location</label>
        <Input id="location" name="location" defaultValue={profile?.location ?? ''} />
      </div>
      <div>
        <label htmlFor="profile_image_url" className="mb-1 block text-xs text-text-faint">Profile image URL</label>
        <Input id="profile_image_url" name="profile_image_url" type="url" defaultValue={profile?.profile_image_url ?? ''} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="github_url" className="mb-1 block text-xs text-text-faint">GitHub URL</label>
          <Input id="github_url" name="github_url" type="url" defaultValue={profile?.github_url ?? ''} />
        </div>
        <div>
          <label htmlFor="linkedin_url" className="mb-1 block text-xs text-text-faint">LinkedIn URL</label>
          <Input id="linkedin_url" name="linkedin_url" type="url" defaultValue={profile?.linkedin_url ?? ''} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="twitter_url" className="mb-1 block text-xs text-text-faint">Twitter URL</label>
          <Input id="twitter_url" name="twitter_url" type="url" defaultValue={profile?.twitter_url ?? ''} />
        </div>
        <div>
          <label htmlFor="website_url" className="mb-1 block text-xs text-text-faint">Website URL</label>
          <Input id="website_url" name="website_url" type="url" defaultValue={profile?.website_url ?? ''} />
        </div>
      </div>
      {state.error && <p role="alert" className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]">{state.error}</p>}
      <Button type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Save profile'}</Button>
    </form>
  );
}
