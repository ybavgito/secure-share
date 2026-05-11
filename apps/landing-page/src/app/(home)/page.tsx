import { Metadata, Viewport } from 'next';
import { octokit } from '$/providers/octokit.server';
import HomeClient from './page.client';

export const viewport: Viewport = {
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#ffffff' },
        { media: '(prefers-color-scheme: dark)', color: '#0b1220' },
    ],
};

export const metadata: Metadata = {
    title: {
        default: 'SecureShare — Secure, self-hosted encrypted file sharing',
        template: '%s | SecureShare',
    },
    description:
        'Self-hostable, end-to-end encrypted file sharing focused on privacy and simplicity.',
    applicationName: 'SecureShare',
    keywords: [
        'file sharing',
        'encrypted',
        'self-hosted',
        'privacy',
        'open-source',
    ],
    authors: [{ name: 'SecureShare', url: '' }],
    openGraph: {
        title: 'SecureShare — Secure file sharing',
        description:
            'Self-hostable, end-to-end encrypted file sharing focused on privacy and simplicity.',
        type: 'website',
        siteName: 'SecureShare',
        images: [
            {
                url: '/public_instances/desktop/secureshare.png',
                width: 1200,
                height: 630,
                alt: 'SecureShare — Secure File Sharing',
            },
        ],
    },
    robots: {
        index: true,
        follow: true,
        nocache: false,
    },
};

export default async function Page() {
    let release = null;
    try {
        const { data } = await octokit.rest.repos.getLatestRelease({
            owner: 'secure-share',
            repo: 'secureshare',
        });
        release = data;
    } catch (_err) {
        release = null;
    }

    return <HomeClient release={release} />;
}
