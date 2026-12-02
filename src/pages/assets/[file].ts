/** Sert les fichiers de assets/ cités dans site.json (le CV PDF), sans les dupliquer dans public/. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import site from '../../../content/site.json';

export const getStaticPaths: GetStaticPaths = () => {
  const files = [site.contact.cv_pdf].filter((f): f is string => typeof f === 'string' && f.startsWith('assets/'));
  return files.map((f) => ({ params: { file: f.slice('assets/'.length) } }));
};

export const GET: APIRoute = async ({ params }) => {
  const data = await readFile(join(process.cwd(), 'assets', String(params.file)));
  const type = params.file?.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream';
  return new Response(data, { headers: { 'Content-Type': type } });
};
