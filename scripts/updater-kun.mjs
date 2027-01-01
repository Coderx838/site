#!/usr/bin/env node
/**
 * Updater-Kun — Automated GitHub project sync worker for Coderx's portfolio.
 *
 * Scans non-fork, non-archived repos belonging to GITHUB_USERNAME (default: Coderx838)
 * for either:
 *   - GitHub topic/tag matching UPDATER_KUN_MARKER (default: "updater-kun")
 *   - "#updater-kun" inside the repo description
 *
 * Parses each repo's README.md to pull title, clean description, optional cover image,
 * and optional metadata directive:
 *   <!-- updater-kun: title=My App; summary=...; cover=https://...; featured=true; tags=web,cli -->
 *
 * Flags:
 *   --include-all   Include all non-fork repos even without marker (used for initial seeding)
 *   --allow-empty   Allow overwriting projects.json with an empty array when 0 marked repos match
 *   --dry-run       Print output summary without writing files
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const USERNAME = process.env.GITHUB_USERNAME || 'Coderx838';
const MARKER = (process.env.UPDATER_KUN_MARKER || 'updater-kun').toLowerCase();
const TOKEN = process.env.GITHUB_TOKEN || '';

const args = new Set(process.argv.slice(2));
const INCLUDE_ALL = args.has('--include-all');
const ALLOW_EMPTY = args.has('--allow-empty');
const DRY_RUN = args.has('--dry-run');

const DATA_DIR = path.resolve(process.cwd(), 'src/data');
const PROJECTS_PATH = path.join(DATA_DIR, 'projects.json');
const META_PATH = path.join(DATA_DIR, 'updater-meta.json');

const HEADERS = {
  'User-Agent': 'Updater-Kun/1.0 (+https://github.com/Coderx838)',
  Accept: 'application/vnd.github+json',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

const IGNORED_REPOS = new Set([USERNAME.toLowerCase()]);

const ANIME_QUIPS = [
  'Stamp check complete! Desk board refreshed, senpai.',
  'Fetched fresh ink from GitHub HQ. Zero bugs harmed.',
  'Pinned the latest builds onto the corkboard.',
  'Paperwork filed! Ready for the next late-night commit.',
  'Scanned the shelves and dusted off the polaroids.',
];

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}: ${await res.text()}`);
  }
  return res.json();
}

async function fetchReadme(owner, repo, defaultBranch) {
  const url = `https://api.github.com/repos/${owner}/${repo}/readme`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) return { raw: '', path: 'README.md' };
  const data = await res.json();
  if (!data?.content) return { raw: '', path: data?.path || 'README.md' };
  const raw = Buffer.from(data.content, 'base64').toString('utf8');
  return { raw, path: data.path || 'README.md', branch: defaultBranch };
}

function parseDirective(markdown) {
  const match = markdown.match(/<!--\s*updater-kun\s*:\s*([\s\S]*?)-->/i);
  if (!match) return {};
  const meta = {};
  for (const part of match[1].split(/[;\n]/)) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim().toLowerCase();
    const value = part.slice(idx + 1).trim();
    if (key && value) meta[key] = value;
  }
  return meta;
}

function stripMarkdownInline(str) {
  return str
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~]+/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(markdown, fallback) {
  const h1 = markdown.match(/^#\s+(.+)$/m);
  if (!h1) return fallback;
  const clean = stripMarkdownInline(h1[1]);
  return clean && clean.length <= 60 ? clean : fallback;
}

function extractSummary(markdown, repoDescription) {
  const cleaned = markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^\s*#.*$/gm, '')
    .replace(/^\s*<div[\s\S]*?<\/div>\s*$/gim, '');

  const blocks = cleaned.split(/\n{2,}/);
  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;
    if (/^(\||-|[*+] |\d+\.|>|!\[|\[!\[|<img|<p|<a)/i.test(trimmed)) continue;
    const plain = stripMarkdownInline(trimmed);
    if (plain.length >= 24 && !/^https?:\/\//.test(plain)) {
      return plain.length > 180 ? `${plain.slice(0, 177).trimEnd()}...` : plain;
    }
  }

  const desc = (repoDescription || '')
    .replace(new RegExp(`#${MARKER}\\b`, 'gi'), '')
    .trim();
  return desc || 'A weird little project built by Coderx.';
}

function isBadgeUrl(url) {
  return /shields\.io|badge|badgen|travis|codecov|github\.com\/.*\/actions/i.test(url);
}

function resolveAssetUrl(rawUrl, owner, repo, branch) {
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const cleanPath = rawUrl.replace(/^\.?\//, '');
  return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${cleanPath}`;
}

function extractCoverImage(markdown, owner, repo, branch) {
  const mdRegex = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const m of markdown.matchAll(mdRegex)) {
    const candidate = m[1];
    if (!isBadgeUrl(candidate) && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(candidate)) {
      return resolveAssetUrl(candidate, owner, repo, branch);
    }
  }
  const htmlRegex = /<img[^>]+src=["']([^"']+)["']/gi;
  for (const m of markdown.matchAll(htmlRegex)) {
    const candidate = m[1];
    if (!isBadgeUrl(candidate) && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(candidate)) {
      return resolveAssetUrl(candidate, owner, repo, branch);
    }
  }
  return null;
}

function hasMarker(repo) {
  const topics = Array.isArray(repo.topics)
    ? repo.topics.map((t) => t.toLowerCase())
    : [];
  const topicMatch = topics.includes(MARKER);
  const descMatch = new RegExp(`#${MARKER}\\b`, 'i').test(repo.description || '');
  return topicMatch || descMatch;
}

function cleanDescription(desc) {
  if (!desc) return '';
  return desc.replace(new RegExp(`#${MARKER}\\b`, 'gi'), '').replace(/\s+/g, ' ').trim();
}

async function main() {
  console.log(`[updater-kun] Scanning github.com/${USERNAME} (marker: #${MARKER} / topic: ${MARKER})`);
  const repos = await fetchJson(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`
  );

  if (!Array.isArray(repos)) {
    throw new Error('Unexpected GitHub API response (expected array).');
  }

  const candidates = repos.filter((repo) => {
    if (repo.fork || repo.private) return false;
    if (IGNORED_REPOS.has(repo.name.toLowerCase())) return false;
    return INCLUDE_ALL ? true : hasMarker(repo);
  });

  const mode = INCLUDE_ALL ? 'seed-all' : 'strict-marker';
  console.log(
    `[updater-kun] Mode: ${mode} | Total public repos: ${repos.length} | Matched: ${candidates.length}`
  );

  if (candidates.length === 0 && !ALLOW_EMPTY && !INCLUDE_ALL) {
    console.log(
      `[updater-kun] 0 repos have the "${MARKER}" topic or "#${MARKER}" description marker yet.`
    );
    console.log(
      `[updater-kun] Keeping existing projects.json intact! Pass --allow-empty to clear it.`
    );
    if (!DRY_RUN) {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const existingRaw = await fs.readFile(META_PATH, 'utf8').catch(() => '{}');
      const existing = JSON.parse(existingRaw);
      const updatedMeta = {
        ...existing,
        lastCheckedAt: new Date().toISOString(),
        username: USERNAME,
        marker: MARKER,
        mode: 'waiting-for-markers',
        totalReposScanned: repos.length,
        matchedMarkerRepos: 0,
        note: `No repos tagged with "${MARKER}" or "#${MARKER}" yet — showing seeded snapshot.`,
      };
      await fs.writeFile(META_PATH, JSON.stringify(updatedMeta, null, 2) + '\n', 'utf8');
    }
    return;
  }

  const projects = [];
  for (const repo of candidates) {
    const readme = await fetchReadme(USERNAME, repo.name, repo.default_branch || 'main');
    const directive = parseDirective(readme.raw);

    const rawTags = directive.tags
      ? directive.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
      : (repo.topics || []).filter((t) => t.toLowerCase() !== MARKER);

    const tags = Array.from(
      new Set([
        ...rawTags,
        ...(repo.language ? [repo.language.toLowerCase()] : []),
      ])
    ).slice(0, 6);

    const title = directive.title || extractTitle(readme.raw, repo.name);
    const shortDesc = cleanDescription(repo.description) || 'No description — check the README.';
    const summary = directive.summary || extractSummary(readme.raw, repo.description);
    const cover = directive.cover || extractCoverImage(readme.raw, USERNAME, repo.name, repo.default_branch || 'main');
    const featured = directive.featured
      ? directive.featured.toLowerCase() === 'true'
      : repo.stargazers_count > 0 || ['HandCricket', 'CoderOS', 'Keystrokes', 'Dial', 'Whiskerwit', 'Gitrisk'].includes(repo.name);

    projects.push({
      id: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: repo.name,
      title,
      shortDescription: shortDesc,
      summary,
      url: repo.html_url,
      homepage: repo.homepage || null,
      language: repo.language || 'Misc',
      stars: repo.stargazers_count || 0,
      archived: Boolean(repo.archived),
      topics: (repo.topics || []).filter((t) => t.toLowerCase() !== MARKER),
      tags,
      cover,
      featured,
      marked: hasMarker(repo),
      updatedAt: repo.pushed_at || repo.updated_at,
    });
  }

  // Sort: featured first, non-archived before archived, then stars desc, then updatedAt desc
  projects.sort((a, b) => {
    if (a.archived !== b.archived) return a.archived ? 1 : -1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (b.stars !== a.stars) return b.stars - a.stars;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const quip = ANIME_QUIPS[projects.length % ANIME_QUIPS.length];
  const meta = {
    worker: 'Updater-Kun',
    username: USERNAME,
    marker: MARKER,
    mode,
    lastSyncedAt: new Date().toISOString(),
    lastCheckedAt: new Date().toISOString(),
    totalReposScanned: repos.length,
    projectCount: projects.length,
    matchedMarkerRepos: candidates.filter((r) => hasMarker(r)).length,
    quip,
  };

  if (DRY_RUN) {
    console.log(JSON.stringify({ meta, sample: projects.slice(0, 3) }, null, 2));
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(PROJECTS_PATH, JSON.stringify(projects, null, 2) + '\n', 'utf8');
  await fs.writeFile(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  console.log(`[updater-kun] Wrote ${projects.length} projects to src/data/projects.json`);
}

main().catch((err) => {
  console.error('[updater-kun] Fatal error:', err);
  process.exit(1);
});
