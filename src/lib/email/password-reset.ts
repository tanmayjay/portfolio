import nodemailer from 'nodemailer';

import { createServiceRoleClient } from '@/lib/supabase/server';

export type BrandedResetConfig = {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string | null;
  smtpPass: string | null;
  fromEmail: string;
  fromName: string | null;
  siteName: string;
  absoluteLogo: string | null;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toAbsoluteUrl(url: string, siteUrl: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${siteUrl.replace(/\/$/, '')}${trimmed}`;
  return null;
}

/**
 * Read the branded-reset mail config. Returns null when there is no usable
 * SMTP host + from address. Side-effect free — safe to call before deciding
 * which send path to use.
 *
 * Note: the `enabled` flag on email_settings governs contact-form
 * notifications; password resets are security mail and only require a
 * usable SMTP host + from address.
 */
export async function readBrandedResetConfig(): Promise<BrandedResetConfig | null> {
  try {
    const supabase = await createServiceRoleClient();
    const [{ data: emailSettings }, { data: siteSettings }] = await Promise.all([
      supabase.from('email_settings').select('*').limit(1).maybeSingle(),
      supabase.from('site_settings').select('site_name, logo_url').limit(1).maybeSingle(),
    ]);
    if (!emailSettings?.smtp_host || !emailSettings?.from_email) return null;
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(
      /\/$/,
      '',
    );
    return {
      smtpHost: emailSettings.smtp_host,
      smtpPort: emailSettings.smtp_port ?? 587,
      smtpSecure: emailSettings.smtp_secure ?? false,
      smtpUser: emailSettings.smtp_user ?? null,
      smtpPass: emailSettings.smtp_pass ?? null,
      fromEmail: emailSettings.from_email,
      fromName: emailSettings.from_name ?? null,
      siteName: siteSettings?.site_name?.trim() || 'Portfolio',
      absoluteLogo:
        (siteSettings?.logo_url ? toAbsoluteUrl(siteSettings.logo_url, siteUrl) : null) ??
        `${siteUrl}/logo-circle.png`,
    };
  } catch {
    return null;
  }
}

/**
 * Send a branded admin password-reset email with the live site name + logo.
 * Never throws — returns sent:false on transport failure.
 */
export async function sendBrandedPasswordResetEmail(input: {
  to: string;
  resetUrl: string;
  config: BrandedResetConfig;
}): Promise<{ sent: boolean; reason?: string }> {
  const { config } = input;
  const safeSite = escapeHtml(config.siteName);
  const safeUrl = escapeHtml(input.resetUrl);
  const initial = escapeHtml((config.siteName.trim().charAt(0) || 'P').toUpperCase());

  const brand = config.absoluteLogo
    ? `<img src="${escapeHtml(config.absoluteLogo)}" alt="" width="32" height="32" style="display:block;width:32px;height:32px;border:0;border-radius:8px;object-fit:cover;" />`
    : `<span style="display:inline-block;width:32px;height:32px;line-height:32px;text-align:center;font-size:16px;font-weight:bold;color:#ffffff;background-color:#238636;border-radius:8px;">${initial}</span>`;

  const html = `<!doctype html><html><body style="margin:0;padding:0;background-color:#f0f3f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f3f6;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #d0d7de;border-radius:12px;max-width:480px;width:100%;">
<tr><td style="padding:24px 28px;border-bottom:1px solid #d0d7de;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td valign="middle" style="padding-right:12px;">${brand}</td>
<td valign="middle" style="font-size:16px;font-weight:600;color:#1f2328;">${safeSite}</td>
</tr></table>
</td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 12px;font-size:22px;color:#1f2328;">Reset your password</h1>
<p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#57606a;">We received a request to reset your ${safeSite} admin password. Follow the button below to choose a new one.</p>
<p style="margin:0 0 20px;"><a href="${safeUrl}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;background-color:#238636;border-radius:8px;text-decoration:none;">Reset password</a></p>
<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#57606a;">If the button doesn't work, copy and paste this link:</p>
<p style="margin:0 0 20px;font-size:13px;line-height:1.6;word-break:break-all;"><a href="${safeUrl}" style="color:#0969da;">${safeUrl}</a></p>
<p style="margin:0;font-size:13px;line-height:1.6;color:#57606a;">If you didn't request this, you can safely ignore this email.</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;

  const text =
    `${config.siteName} — Reset your password\n\n` +
    `We received a request to reset your ${config.siteName} admin password.\n\n` +
    `${input.resetUrl}\n\n` +
    `If you didn't request this, you can safely ignore this email.`;

  try {
    const transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      auth:
        config.smtpUser && config.smtpPass
          ? { user: config.smtpUser, pass: config.smtpPass }
          : undefined,
    });

    await transporter.sendMail({
      from: config.fromName ? `${config.fromName} <${config.fromEmail}>` : config.fromEmail,
      to: input.to,
      subject: `${config.siteName} — Reset your password`,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error('Branded password-reset email failed:', error);
    return { sent: false, reason: 'transport-error' };
  }
}
