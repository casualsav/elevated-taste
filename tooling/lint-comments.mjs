#!/usr/bin/env node
/**
 * Fails on comments that stand in for clear code; RULES lists the kinds and what to do about each.
 * A comment with an https link passes: it points at the outside fact that makes it necessary.
 *
 * node tooling/lint-comments.mjs            # every source file git does not ignore
 * node tooling/lint-comments.mjs <file...>
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_LINES = 4;
const MAX_HEADER_LINES = 14;

const JS_TOKEN = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`|(?<=(?:[(,=:[!&|?{};+>]|\breturn|^)\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//gm;
const MARKUP_COMMENT = /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^[ \t]*\/\/[^\n]*/gm;
const HASH_TOKEN = /'[^'\n]*'|"(?:\\.|[^"\\\n])*"|(?<=^|\s)#(?!!)[^\n]*/gm;
const TOKENS = {
  '.mjs': JS_TOKEN, '.js': JS_TOKEN, '.html': MARKUP_COMMENT, '.css': MARKUP_COMMENT,
  '.sh': HASH_TOKEN, '.py': HASH_TOKEN, '.yml': HASH_TOKEN, '.service': HASH_TOKEN,
};

const RULES = [
  ['workaround', /\b(TODO|FIXME|HACK|XXX)\b|\b(work-?arounds?|work around|kludge|for now|quick fix|temporary (fix|hack|solution)|band-?aid)\b/i,
    'fix the cause that makes the workaround necessary, or link the outside bug that forces it'],
  ['history', /\bused to (be|have|return|throw|fail|call|read|write|count|pass|show|live|do)\b|\b(previously|formerly|originally)\b|\b20\d\d-\d\d-\d\d\b|\bPhase \d|\bPR #\d/i,
    'say what holds today; what changed belongs in the commit message'],
  ['banner', /[─═]{3}|[-=*#~]{4}/,
    'drop the divider; if the file needs sections, split it'],
  ['dead-code', /^(?:(?:const|let|var|import|return|await|export)\b.*;|(?:if|for|while) \(.*\{|\}.*;?|[\w.]+\(.*\);)$/m,
    'delete the code; git keeps it'],
];
const GLUE = new Set('the and for with from into this that then each all its are not our use get set'.split(' '));

const words = (s) => (s.toLowerCase().match(/[a-z]{3,}/g) || []).filter((w) => !GLUE.has(w));

function restates(text, code) {
  const said = words(text);
  const shown = code.toLowerCase();
  return said.length > 0 && !text.includes('\n') && said.every((w) => shown.includes(w.replace(/(?:ing|es|s)$/, '')));
}

export function findComments(name, src) {
  const lines = src.split('\n');
  const found = [];
  for (const m of src.matchAll(TOKENS[extname(name)])) {
    if (!/^(\/\/|\/\*|<!--|#)/.test(m[0].trimStart())) continue;
    const start = m.index + m[0].length - m[0].trimStart().length;
    const line = src.slice(0, start).split('\n').length;
    const before = lines[line - 1].slice(0, start - src.lastIndexOf('\n', start - 1) - 1);
    const text = m[0].trim().replace(/^(\/\*\*?|<!--)|(\*\/|-->)$/g, '').split('\n')
      .map((l) => l.replace(/^\s*(\/\/|\*|#)? ?/, '').trimEnd()).join('\n').trim();
    const end = line + m[0].trim().split('\n').length - 1;
    const own = !before.trim();
    const last = found.at(-1);
    if (own && last?.own && last.end === line - 1 && /^(\/\/|#)/.test(m[0].trimStart()) && last.single) {
      last.text += `\n${text}`;
      last.end = end;
    } else found.push({ line, end, own, text, before, single: !/^(\/\*|<!--)/.test(m[0].trimStart()) });
  }
  return found.map((c) => ({ ...c, code: c.own ? lines.slice(c.end).find((l) => l.trim()) || '' : c.before }));
}

export function lintComments(name, src) {
  if (/^\/\*\*? Generated from/.test(src)) return [];
  const header = src.split('\n').findIndex((l) => l.trim() && !/^(#!|<!doctype|name:)/i.test(l)) + 1;
  const findings = [];
  for (const c of findComments(name, src)) {
    if (/https:\/\//.test(c.text)) continue;
    const report = (rule, fix) => findings.push({ line: c.line, rule, fix, text: c.text.split('\n')[0].slice(0, 80) });
    for (const [rule, re, fix] of RULES) if (re.test(c.text)) report(rule, fix);
    if (restates(c.text, c.code)) report('restates', 'delete it; if the code is unclear without it, rename things until it is clear');
    const max = c.line === header ? MAX_HEADER_LINES : MAX_LINES;
    if (c.text.split('\n').filter(Boolean).length > max) report('long', `keep the why in ${max} lines; code that needs more explaining needs simplifying`);
  }
  return findings;
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const named = process.argv.slice(2);
  const files = (named.length ? named : execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n'))
    .filter((f) => TOKENS[extname(f)] && existsSync(f));
  let count = 0;
  for (const f of files) for (const x of lintComments(f, readFileSync(f, 'utf8'))) {
    count++;
    console.error(`${f}:${x.line} ${x.rule}: "${x.text}"\n  → ${x.fix}`);
  }
  if (count) {
    console.error(`\n${count} comment(s) to fix. Keep a comment only for a short why the code cannot show. Rewording one to pass leaves the cause in place.`);
    process.exit(1);
  }
}
