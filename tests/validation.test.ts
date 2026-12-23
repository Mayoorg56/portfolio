import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from '@/lib/default-data';
import {
  isValidEmail,
  normalizeStringArray,
  sanitizeFilename,
  sanitizeUrl,
  validateNonEmptyText,
  validateUploadMetadata,
} from '@/lib/validation';

describe('validation utilities', () => {
  it('validates allowed certificate images and rejects oversized or invalid formats', () => {
    expect(
      validateUploadMetadata(
        { name: 'deloitte.png', type: 'image/png', size: 1024 * 500 },
        'certificate-image',
      ),
    ).toEqual({ valid: true, extension: '.png' });

    expect(
      validateUploadMetadata(
        { name: 'photo.webp', type: 'image/webp', size: 2 * 1024 * 1024 },
        'certificate-image',
      ),
    ).toEqual({ valid: true, extension: '.webp' });

    expect(
      validateUploadMetadata(
        { name: 'malware.exe', type: 'application/octet-stream', size: 512 },
        'certificate-image',
      ).valid,
    ).toBe(false);

    expect(
      validateUploadMetadata(
        { name: 'huge.jpg', type: 'image/jpeg', size: 12 * 1024 * 1024 },
        'certificate-image',
      ).valid,
    ).toBe(false);
  });

  it('validates PDF uploads for certificates and resume', () => {
    expect(
      validateUploadMetadata(
        { name: 'Mayoor_Resume.pdf', type: 'application/pdf', size: 500_000 },
        'resume-pdf',
      ),
    ).toEqual({ valid: true, extension: '.pdf' });

    expect(
      validateUploadMetadata(
        { name: 'notes.txt', type: 'text/plain', size: 100 },
        'certificate-pdf',
      ).valid,
    ).toBe(false);
  });

  it('sanitizes URLs and blocks unsafe schemes', () => {
    expect(sanitizeUrl('https://github.com/Mayoorg56')).toBe(
      'https://github.com/Mayoorg56',
    );
    expect(sanitizeUrl('linkedin.com/in/mayoor')).toBe(
      'https://linkedin.com/in/mayoor',
    );
    expect(sanitizeUrl('mailto:mayoorcn.07@gmail.com')).toBe(
      'mailto:mayoorcn.07@gmail.com',
    );
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
  });

  it('sanitizes filenames and validates emails/strings', () => {
    expect(sanitizeFilename('../../my cert (final).pdf')).toBe('my_cert_final_.pdf');
    expect(isValidEmail('mayoorcn.07@gmail.com')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(normalizeStringArray('Python, C, Java, ')).toEqual(['Python', 'C', 'Java']);
    expect(validateNonEmptyText('   ', 'Title').ok).toBe(false);
    expect(validateNonEmptyText('  Cyber Job Simulation ', 'Title')).toEqual({
      ok: true,
      value: 'Cyber Job Simulation',
    });
  });

  it('includes accurate resume baseline entities for Mayoor C N', () => {
    expect(DEFAULT_PROFILE.full_name).toBe('Mayoor C N');
    expect(DEFAULT_PROFILE.email).toBe('mayoorcn.07@gmail.com');
    expect(DEFAULT_EDUCATION.length).toBe(3);
    expect(DEFAULT_PROJECTS.some((p) => p.title.includes('BookSpace'))).toBe(true);
    expect(
      DEFAULT_PROJECTS.some(
        (p) =>
          p.title === 'Tanpura Drone Oscillator Module' &&
          p.repo_url === 'https://github.com/Mayoorg56',
      ),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some((c) => c.issuing_organization.includes('Deloitte')),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some(
        (c) =>
          c.issuing_organization.includes('Google Cloud') &&
          c.title === 'Introduction to Generative AI Studio',
      ),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some((c) =>
        Boolean(c.verification_url?.includes('courses.cognitiveclass.ai')),
      ),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some(
        (c) =>
          c.title.includes('Future Sprint 2026') &&
          c.pdf_url === '/certificates/future-sprint-2026-hackathon.pdf',
      ),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some(
        (c) =>
          c.title.includes('SCOPE 2026') &&
          c.image_url === '/certificates/st-aloysius-scope-2026-iot-misting-paper.jpg',
      ),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some((c) => c.issuing_organization === 'Infosys | Springboard'),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some((c) => c.issuing_organization === 'Board Infinity'),
    ).toBe(true);
    expect(
      DEFAULT_CERTIFICATES.some(
        (c) =>
          c.title.includes('From Hardware to Intelligent Systems') &&
          c.image_url?.includes('robotics-workshop-hardware-to-intelligent-systems-ii-prize.jpg'),
      ),
    ).toBe(true);
    expect(
      DEFAULT_SKILLS.map((s) => s.name),
    ).toEqual(expect.arrayContaining(['Python', 'C', 'Java', 'HTML', 'CSS', 'KiCad']));
    expect(
      DEFAULT_ACHIEVEMENTS.some((a) => a.title.includes('IoT Club of Innovation')),
    ).toBe(true);
  });
});
