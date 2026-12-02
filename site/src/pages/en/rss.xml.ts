// /en/rss.xml: RSS 2.0 feed of the published English articles (none yet, so an empty feed).
import type { APIRoute } from 'astro';
import { feedAntwort } from '../../lib/feed';

export const GET: APIRoute = () => feedAntwort('en');
