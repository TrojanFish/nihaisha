import React, { useMemo, useState } from 'react';
import { hexagramsData, Hexagram } from '../../data/hexagrams';
import {
  EIGHT_PALACES_CONFIG,
  PALACE_RANKS,
  XIANTIAN_TRIGRAMS_META,
  getHexLines,
  buildHexagramNajia,
} from '../../utils/ichingEngine';
import { Search, X, Grid3X3, Layers } from 'lucide-react';

interface HexagramAtlasMatrixProps {
  selectedHex: Hexagram;
  onSelectHex: (hex: Hexagram) => void;
}

const PALACE_SHI_LABELS = ['六世', '初世', '二世', '三世', '四世', '五世', '四世', '三世'];

const CellYaoGlyph: React.FC<{ lines: number[]; active?: boolean }> = ({ lines, active }) => (
  <div className="w-7 flex flex-col gap-[2px] mx-auto" aria-hidden="true">
    {[5, 4, 3, 2, 1, 0].map(idx =>
      lines[idx] === 1 ? (
        <span
          key={idx}
          className={`h-[2px] w-full block ${
            active ? 'bg-[var(--yao-moving)]' : 'bg-[var(--yao-yang)]'
          }`}
        />
      ) : (
        <span key={idx} className="h-[2px] w-full flex items-center gap-[3px]">
          <span
            className={`h-full flex-1 block ${
              active ? 'bg-[var(--yao-moving)]' : 'bg-[var(--yao-yin)]'
            }`}
          />
          <span
            className={`h-full flex-1 block ${
              active ? 'bg-[var(--yao-moving)]' : 'bg-[var(--yao-yin)]'
            }`}
          />
        </span>
      )
    )}
  </div>
);

export const HexagramAtlasMatrix: React.FC<HexagramAtlasMatrixProps> = ({
  selectedHex,
  onSelectHex,
}) => {
  const [atlasMode, setAtlasMode] = useState<'xiantian' | 'palaces'>('xiantian');
  const [query, setQuery] = useState('');
  const [hoveredCoord, setHoveredCoord] = useState<{ row: number; col: number } | null>(null);

  const hexByPair = useMemo(() => {
    const map = new Map<string, Hexagram>();
    for (const h of hexagramsData) {
      map.set(`${h.upperTrigram}::${h.lowerTrigram}`, h);
    }
    return map;
  }, []);

  const hexByNum = useMemo(() => {
    const map = new Map<number, Hexagram>();
    for (const h of hexagramsData) {
      map.set(h.num, h);
    }
    return map;
  }, []);

  const matchedNums = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const set = new Set<number>();
    for (const h of hexagramsData) {
      if (
        h.name.toLowerCase().includes(q) ||
        h.pinyin.toLowerCase().includes(q) ||
        h.divinationKey.toLowerCase().includes(q) ||
        h.judgment.toLowerCase().includes(q) ||
        String(h.num) === q
      ) {
        set.add(h.num);
      }
    }
    return set;
  }, [query]);

  const matchedList = useMemo(() => {
    if (!matchedNums) return [];
    return hexagramsData.filter(h => matchedNums.has(h.num));
  }, [matchedNums]);

  const palacesOnly = useMemo(() => EIGHT_PALACES_CONFIG.filter(p => p.range !== null), []);

  const previewHex = useMemo(() => {
    if (!hoveredCoord) return selectedHex;
    if (atlasMode === 'xiantian') {
      const upper = XIANTIAN_TRIGRAMS_META[hoveredCoord.row];
      const lower = XIANTIAN_TRIGRAMS_META[hoveredCoord.col];
      if (!upper || !lower) return selectedHex;
      return hexByPair.get(`${upper.key}::${lower.key}`) || selectedHex;
    }
    const palace = palacesOnly[hoveredCoord.row];
    const num = palace?.range?.[hoveredCoord.col];
    return (num ? hexByNum.get(num) : undefined) || selectedHex;
  }, [hoveredCoord, atlasMode, selectedHex, hexByPair, palacesOnly, hexByNum]);

  const previewNajia = useMemo(() => buildHexagramNajia(previewHex), [previewHex]);

  return (
    <section className="song-sheet p-5 sm:p-7 space-y-5">
      {/* Top Toolbar: Mode Switch + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--card-border)] pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)]">
            <button
              type="button"
              onClick={() => {
                setAtlasMode('xiantian');
                setHoveredCoord(null);
              }}
              className={`px-3.5 py-2 text-xs sm:text-sm font-serif font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                atlasMode === 'xiantian'
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>先天 8×8 重卦交汇大阵</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAtlasMode('palaces');
                setHoveredCoord(null);
              }}
              className={`px-3.5 py-2 text-xs sm:text-sm font-serif font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                atlasMode === 'palaces'
                  ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>京房八宫世序阵</span>
            </button>
          </div>
          <span className="text-xs font-serif text-[var(--text-subtle)] hidden sm:inline">
            {atlasMode === 'xiantian'
              ? '纵列上卦（外）· 横排下卦（内）· 任点一卦即入殿推演'
              : '八宫五行归属 × 本宫至归魂八世 · 一目洞见世应源流'}
          </span>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-subtle)]" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="阵中搜卦：卦名、拼音、卦号或要诀..."
            className="w-full pl-9 pr-8 py-2 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs sm:text-sm font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-2.5 text-[var(--text-subtle)] hover:text-[var(--accent)]"
              aria-label="清空搜索"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live Coordinate / Hover Preview Banner */}
      <div className="song-xuan-plaque px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl leading-none font-serif text-[var(--text-main)] shrink-0">
            {previewHex.symbol}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                第 {previewHex.num} 卦 · {previewHex.name}
              </span>
              <span className="text-[11px] font-serif text-[var(--jade)] font-bold">
                {previewNajia.palaceLabel}（{previewNajia.palaceElement}）· {previewNajia.rankLabel}
              </span>
              <span className="text-[11px] font-serif text-[var(--text-muted)]">
                · 上{previewHex.upperTrigram} / 下{previewHex.lowerTrigram}
              </span>
            </div>
            <p className="text-xs font-serif text-[var(--text-muted)] truncate mt-0.5">
              {previewHex.divinationKey}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-serif text-[var(--text-subtle)] shrink-0">
          {hoveredCoord ? '悬停预览 · 点击直入推演主台' : '当前主台所选之卦'}
        </span>
      </div>

      {/* Quick Search Match Strip when filtering */}
      {matchedNums && (
        <div className="border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] px-3.5 py-2.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-serif font-bold text-[var(--accent)]">
            命中 {matchedList.length} 卦：
          </span>
          {matchedList.length === 0 ? (
            <span className="text-xs font-serif text-[var(--text-subtle)]">
              阵中未见此关键词，请换用卦名（如「既济」「谦」「乾」）或卦号（1-64）。
            </span>
          ) : (
            matchedList.slice(0, 14).map(h => (
              <button
                key={h.num}
                type="button"
                onClick={() => onSelectHex(h)}
                className="px-2 py-1 border border-[var(--card-border)] hover:border-[var(--accent)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] text-xs font-serif text-[var(--text-main)] hover:text-[var(--accent-on-solid)] transition-colors"
              >
                {h.symbol} #{h.num} {h.name}
              </button>
            ))
          )}
        </div>
      )}

      {/* Matrix Grid Viewport */}
      {atlasMode === 'xiantian' ? (
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[760px]">
            <table
              className="w-full border-collapse table-fixed"
              onMouseLeave={() => setHoveredCoord(null)}
            >
              <thead>
                <tr>
                  <th className="w-[104px] border border-[var(--card-border)] bg-[var(--bg-secondary)] p-2 text-center font-serif">
                    <div className="text-[10px] text-[var(--accent)] font-bold tracking-wider">
                      上卦（外）↓
                    </div>
                    <div className="border-t border-[var(--card-border)] my-1" />
                    <div className="text-[10px] text-[var(--jade)] font-bold tracking-wider">
                      下卦（内）→
                    </div>
                  </th>
                  {XIANTIAN_TRIGRAMS_META.map((tri, colIdx) => {
                    const isColActive = hoveredCoord?.col === colIdx;
                    return (
                      <th
                        key={tri.key}
                        className={`border border-[var(--card-border)] p-2 text-center font-serif transition-colors ${
                          isColActive
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                            : 'bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                        }`}
                      >
                        <div className="text-lg leading-none">{tri.glyph}</div>
                        <div className="text-xs font-bold mt-1">
                          {tri.name}
                          <span
                            className={`text-[10px] font-normal ml-0.5 ${
                              isColActive ? 'opacity-85' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {tri.nature}·{tri.element}
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {XIANTIAN_TRIGRAMS_META.map((upperTri, rowIdx) => {
                  const isRowActive = hoveredCoord?.row === rowIdx;
                  return (
                    <tr key={upperTri.key}>
                      <th
                        className={`border border-[var(--card-border)] p-2 text-left font-serif transition-colors ${
                          isRowActive
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                            : 'bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-lg leading-none">{upperTri.glyph}</span>
                          <div className="text-right">
                            <div className="text-xs font-bold leading-tight">
                              上{upperTri.name}
                              {upperTri.nature}
                            </div>
                            <div
                              className={`text-[10px] font-normal ${
                                isRowActive ? 'opacity-85' : 'text-[var(--text-subtle)]'
                              }`}
                            >
                              数{upperTri.xiantianNum} · {upperTri.element}
                            </div>
                          </div>
                        </div>
                      </th>

                      {XIANTIAN_TRIGRAMS_META.map((lowerTri, colIdx) => {
                        const hex = hexByPair.get(`${upperTri.key}::${lowerTri.key}`);
                        if (!hex) {
                          return (
                            <td
                              key={lowerTri.key}
                              className="border border-[var(--card-border)] bg-[var(--card-bg)] p-2 text-center text-xs text-[var(--text-subtle)]"
                            >
                              —
                            </td>
                          );
                        }
                        const isSelected = hex.num === selectedHex.num;
                        const isCrosshair =
                          hoveredCoord !== null &&
                          (hoveredCoord.row === rowIdx || hoveredCoord.col === colIdx);
                        const isExactHover =
                          hoveredCoord?.row === rowIdx && hoveredCoord?.col === colIdx;
                        const isPureDouble = rowIdx === colIdx;
                        const isDimmed = matchedNums !== null && !matchedNums.has(hex.num);
                        const isSearchHit = matchedNums !== null && matchedNums.has(hex.num);
                        const lines = getHexLines(hex);

                        return (
                          <td
                            key={lowerTri.key}
                            className={`border border-[var(--card-border)] p-0 align-top transition-opacity ${
                              isDimmed ? 'opacity-20' : 'opacity-100'
                            }`}
                          >
                            <button
                              type="button"
                              onMouseEnter={() => setHoveredCoord({ row: rowIdx, col: colIdx })}
                              onFocus={() => setHoveredCoord({ row: rowIdx, col: colIdx })}
                              onClick={() => onSelectHex(hex)}
                              className={`w-full h-full px-1.5 py-2.5 text-center transition-colors relative flex flex-col items-center justify-between gap-1.5 ${
                                isSelected
                                  ? 'bg-[var(--accent-light)] ring-2 ring-inset ring-[var(--accent)]'
                                  : isSearchHit
                                  ? 'bg-[var(--accent-light)] ring-1 ring-inset ring-[var(--accent)]'
                                  : isExactHover
                                  ? 'bg-[var(--bg-surface-hover)]'
                                  : isCrosshair
                                  ? 'bg-[var(--bg-surface-soft)]'
                                  : isPureDouble
                                  ? 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-surface-hover)]'
                                  : 'bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)]'
                              }`}
                            >
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="absolute top-1 right-1 w-1.5 h-1.5 bg-[var(--accent)]"
                                />
                              )}
                              <CellYaoGlyph lines={lines} active={isSelected || isSearchHit} />
                              <div className="w-full">
                                <div
                                  className={`font-serif text-xs leading-tight truncate ${
                                    isSelected || isSearchHit
                                      ? 'font-bold text-[var(--accent)]'
                                      : 'font-bold text-[var(--text-main)]'
                                  }`}
                                >
                                  {hex.name}
                                </div>
                                <div className="text-[10px] font-mono text-[var(--text-subtle)] mt-0.5 tabular-nums">
                                  #{hex.num}
                                  {isPureDouble && (
                                    <span className="ml-1 text-[var(--jade)] font-serif">纯</span>
                                  )}
                                </div>
                              </div>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Jing Fang Eight Palaces 8x8 Matrix */
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[760px]">
            <table
              className="w-full border-collapse table-fixed"
              onMouseLeave={() => setHoveredCoord(null)}
            >
              <thead>
                <tr>
                  <th className="w-[116px] border border-[var(--card-border)] bg-[var(--bg-secondary)] p-2 text-center font-serif text-[11px] font-bold text-[var(--text-main)]">
                    京房八宫 ↓ / 世序 →
                  </th>
                  {PALACE_RANKS.map((rank, colIdx) => {
                    const isColActive = hoveredCoord?.col === colIdx;
                    return (
                      <th
                        key={rank}
                        className={`border border-[var(--card-border)] p-2 text-center font-serif transition-colors ${
                          isColActive
                            ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                            : 'bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                        }`}
                      >
                        <div className="text-xs font-bold">{rank}</div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            isColActive ? 'opacity-85' : 'text-[var(--text-subtle)]'
                          }`}
                        >
                          {PALACE_SHI_LABELS[colIdx]}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {palacesOnly.map((palace, rowIdx) => {
                  const isRowActive = hoveredCoord?.row === rowIdx;
                  const shortTitle = palace.label.replace(/\s*\(.+?\)/, '');
                  return (
                    <tr key={palace.id}>
                      <th
                        className={`border border-[var(--card-border)] px-2.5 py-2 text-left font-serif transition-colors ${
                          isRowActive
                            ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                            : 'bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                        }`}
                      >
                        <div className="text-xs font-bold">{shortTitle}</div>
                        <div
                          className={`text-[10px] font-normal mt-0.5 ${
                            isRowActive ? 'opacity-85' : 'text-[var(--accent)]'
                          }`}
                        >
                          五行属{palace.element}
                        </div>
                      </th>

                      {(palace.range || []).map((hexNum, colIdx) => {
                        const hex = hexByNum.get(hexNum);
                        if (!hex) return null;
                        const isSelected = hex.num === selectedHex.num;
                        const isCrosshair =
                          hoveredCoord !== null &&
                          (hoveredCoord.row === rowIdx || hoveredCoord.col === colIdx);
                        const isExactHover =
                          hoveredCoord?.row === rowIdx && hoveredCoord?.col === colIdx;
                        const isDimmed = matchedNums !== null && !matchedNums.has(hex.num);
                        const isSearchHit = matchedNums !== null && matchedNums.has(hex.num);
                        const lines = getHexLines(hex);

                        return (
                          <td
                            key={hexNum}
                            className={`border border-[var(--card-border)] p-0 align-top transition-opacity ${
                              isDimmed ? 'opacity-20' : 'opacity-100'
                            }`}
                          >
                            <button
                              type="button"
                              onMouseEnter={() => setHoveredCoord({ row: rowIdx, col: colIdx })}
                              onFocus={() => setHoveredCoord({ row: rowIdx, col: colIdx })}
                              onClick={() => onSelectHex(hex)}
                              className={`w-full h-full px-1.5 py-2.5 text-center transition-colors relative flex flex-col items-center justify-between gap-1.5 ${
                                isSelected
                                  ? 'bg-[var(--accent-light)] ring-2 ring-inset ring-[var(--accent)]'
                                  : isSearchHit
                                  ? 'bg-[var(--accent-light)] ring-1 ring-inset ring-[var(--accent)]'
                                  : isExactHover
                                  ? 'bg-[var(--bg-surface-hover)]'
                                  : isCrosshair
                                  ? 'bg-[var(--bg-surface-soft)]'
                                  : colIdx === 0
                                  ? 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-surface-hover)]'
                                  : 'bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)]'
                              }`}
                            >
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="absolute top-1 right-1 w-1.5 h-1.5 bg-[var(--accent)]"
                                />
                              )}
                              <CellYaoGlyph lines={lines} active={isSelected || isSearchHit} />
                              <div className="w-full">
                                <div
                                  className={`font-serif text-xs leading-tight truncate ${
                                    isSelected || isSearchHit
                                      ? 'font-bold text-[var(--accent)]'
                                      : 'font-bold text-[var(--text-main)]'
                                  }`}
                                >
                                  {hex.name}
                                </div>
                                <div className="text-[10px] font-mono text-[var(--text-subtle)] mt-0.5 tabular-nums">
                                  #{hex.num}
                                </div>
                              </div>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
