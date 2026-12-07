import { useEffect, useState } from 'react';
import { isSupabaseConfigured, selectRows } from './supabase';
import { HERO_SLIDES, PRODUCTS, SERVICES } from '../data/catalog.js';

const DEFAULTS = {
  heroSlides: HERO_SLIDES,
  services: SERVICES,
  products: PRODUCTS,
  showcase: null,
};

/** Rows may hold a full URL, an app path, or just a bare filename. */
function toImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const raw = value.trim();
  if (raw.startsWith('/') || /^https?:\/\//i.test(raw)) return raw;
  return `/images/${raw}`;
}

const keep = (row) => row && typeof row === 'object';

function mapSlides(rows) {
  const slides = (rows || [])
    .filter((row) => keep(row) && row.label && toImageUrl(row.image))
    .map((row) => ({
      id: String(row.id ?? row.label),
      label: row.label,
      image: toImageUrl(row.image),
      alt: row.alt || row.label,
    }));
  return slides.length ? slides : DEFAULTS.heroSlides;
}

// The console uploads studio photography through hero_slides, so the "What We Do"
// showcase band takes the first image that genuinely came from Supabase. Bundled
// hero slides never qualify, otherwise the band could never fall back.
function mapShowcase(rows) {
  const live = byOrder(rows).find((row) => keep(row) && toImageUrl(row.image));
  if (!live) return null;
  return {
    image: toImageUrl(live.image),
    alt: live.alt || live.label || 'Nero Interior joinery work in progress',
  };
}

function mapServices(rows) {
  const services = (rows || [])
    .filter((row) => keep(row) && row.title)
    .map((row) => ({
      id: String(row.id ?? row.title),
      title: row.title,
      description: row.description || '',
    }));
  return services.length ? services : DEFAULTS.services;
}

function mapProducts(rows) {
  const products = (rows || [])
    .filter((row) => keep(row) && row.name && Number.isFinite(Number(row.price)))
    .map((row) => ({
      id: String(row.id ?? row.name),
      name: row.name,
      category: row.category || 'all',
      dimensions: row.dimensions || '',
      finish: row.finish || '',
      price: Number(row.price),
      tag: row.tag || 'In Stock',
      image: toImageUrl(row.image),
    }));
  return products.length ? products : DEFAULTS.products;
}

// One request for the whole site, shared by every section that calls the hook.
let sharedPromise = null;

// PostgREST gives no guaranteed order, so the console's sort_order is applied here.
const byOrder = (rows) =>
  [...(rows || [])].sort((a, b) => (Number(a?.sort_order) || 0) - (Number(b?.sort_order) || 0));

function loadCatalog() {
  if (!sharedPromise) {
    sharedPromise = Promise.all([
      selectRows('hero_slides'),
      selectRows('services'),
      selectRows('products'),
    ])
      .then(([slides, services, products]) => ({
        heroSlides: mapSlides(byOrder(slides)),
        services: mapServices(byOrder(services)),
        products: mapProducts(byOrder(products)),
        showcase: mapShowcase(slides),
      }))
      .catch(() => DEFAULTS);
  }
  return sharedPromise;
}

export default function useCatalog() {
  const [catalog, setCatalog] = useState(DEFAULTS);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let cancelled = false;
    loadCatalog().then((next) => {
      if (!cancelled) setCatalog(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return catalog;
}
