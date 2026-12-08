import {ILLUSTRATIONS, imageURL} from './illustrations/catalog.mjs';

export const CHARACTER_VERSION = 'character-stage-v1';
export const CHARACTER_CARDS = Object.freeze(ILLUSTRATIONS.map(art => Object.freeze({
 id: 'character/' + art.id, rarity: 'R' + art.rarity, placeholderArtKey: art.id
})));
const artwork = new Map(CHARACTER_CARDS.map((card, i) => [card.id, ILLUSTRATIONS[i]]));
export const characterArt = id => artwork.get(id);
export const characterName = id => artwork.get(id)?.characterName ?? id;
export function showCharacter(symbol, id) {
 const art = artwork.get(id);
 symbol.textContent = '◇';
 if (!art) return;
 const face = symbol.ownerDocument.createElement('span');
 face.className = 'character-face';
 face.dataset.grade = art.rarity;
 const fallback = () => {
  const name = symbol.ownerDocument.createElement('strong');
  name.textContent = art.characterName;
  const stars = symbol.ownerDocument.createElement('small');
  stars.textContent = '★'.repeat(art.rarity);
  face.replaceChildren(name, stars);
 };
 symbol.replaceChildren(face);
 fallback();
 const preview = art.assetStatus === 'thumbnail_only';
 if (preview) face.classList.add('character-preview-art');
 const img = symbol.ownerDocument.createElement('img');
 img.alt = art.characterName;
 img.className = 'gacha-character-art';
 img.decoding = 'async';
 if (symbol.closest('.gacha-inventory-grid') || symbol.closest('.gacha-result-card')) img.loading = 'lazy';
 img.style.visibility = 'hidden';
 img.onload = () => { img.style.visibility = ''; face.replaceChildren(img); };
 img.onerror = () => img.remove();
 face.append(img);
 img.src = imageURL(art, {review: art.assetStatus !== 'card_jpg'});

}
// Banner identity is independent of the stored card identity.
const seriesNames = new Map(ILLUSTRATIONS.map(art => [art.seriesId, art.seriesName]));
export const SERIES = Object.freeze([...seriesNames].map(([id, title]) => {
 const cards = Object.freeze(CHARACTER_CARDS.filter(card => artwork.get(card.id).seriesId === id));
 const bannerId = 'series-' + id;
 const version = bannerId + '-v1';
 const pools = [5000, 3000, 1500, 500].map((weightBps, index) => {
  const rarity = 'R' + (index + 1);
  const cardIds = cards.filter(card => card.rarity === rarity).map(card => card.id);
  return Object.freeze({rarity, weightBps, cardIds:Object.freeze(cardIds)});
 });
 const config = Object.freeze({schemaVersion:1, version, guarantee:'none', pools:Object.freeze(pools)});
 const cover = id === 'hunter-hunter'
  ? artwork.get('character/hunter-hunter-hisoka-r4')
  : cards.map(card => artwork.get(card.id)).find(art => art.rarity === 4 && art.assetStatus !== 'thumbnail_only');
 return Object.freeze({id, title, bannerId, cards, config, cover:imageURL(cover,{review:cover?.assetStatus==='source_jpg'}),
  names:[...new Set(cards.map(card => characterName(card.id)))].join(' · ')});
}));
const byVersion = new Map(SERIES.map(series => [series.config.version, series]));
export const seriesForVersion = version => byVersion.get(version);
