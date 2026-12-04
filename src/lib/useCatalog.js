import { useEffect, useState } from 'react';
import { isSupabaseConfigured, selectRows } from './supabase';
import { HERO_SLIDES, PRODUCTS, SERVICES } from '../data/catalog.js';

const DEFAULTS = {
  heroSlides: HERO_SLIDES,
  services: SERVICES,
  products: PRODUCTS,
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
      caption: row.caption || '',
    }));
  return slides.length ? slides : DEFAULTS.heroSlides;
}

function mapServices(rows) {
  const services = (rows || [])
    .filter((row) => keep(row) && row.title && toImageUrl(row.image))
    .map((row) => ({
      id: String(row.id ?? row.title),
      category: row.category || 'Bespoke Joinery',
      timeline: row.timeline || '',
      title: row.title,
      description: row.description || '',
      specHighlight: row.spec_highlight || row.specHighlight || '',
      image: toImageUrl(row.image),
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

function loadCatalog() {
  if (!sharedPromise) {
    sharedPromise = Promise.all([
      selectRows('hero_slides'),
      selectRows('services'),
      selectRows('products'),
    ])
      .then(([slides, services, products]) => ({
        heroSlides: mapSlides(slides),
        services: mapServices(services),
        products: mapProducts(products),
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
