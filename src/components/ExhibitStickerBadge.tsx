import React from 'react';
import {
  getExhibitPartyStyle,
  type ExhibitStickerConfig,
} from '../utils/exhibitSticker';

interface ExhibitStickerBadgeProps {
  config: ExhibitStickerConfig;
  scale?: number;
  draggable?: boolean;
  isDragging?: boolean;
  onPointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  className?: string;
  testId?: string;
}

export const ExhibitStickerBadge: React.FC<ExhibitStickerBadgeProps> = ({
  config,
  scale = 1,
  draggable = false,
  isDragging = false,
  onPointerDown,
  className = '',
  testId = 'exhibit-sticker-card',
}) => {
  const partyStyle = getExhibitPartyStyle(config.party);
  const displayExhibitId = (config.exhibitId || 'EXHIBIT A').trim() || 'EXHIBIT A';
  const displayDocket =
    config.showDocketNo && config.docketNo.trim().length > 0 ? config.docketNo.trim() : '';

  const isCompactScale = scale < 0.75;

  return (
    <div
      data-testid={testId}
      onPointerDown={onPointerDown}
      role={draggable ? 'button' : undefined}
      aria-label={
        draggable
          ? `Exhibit sticker ${partyStyle.headerText} ${displayExhibitId}. Drag to reposition.`
          : undefined
      }
      className={`overflow-hidden rounded-[6px] shadow-sm select-none ${
        draggable
          ? isDragging
            ? 'cursor-grabbing ring-2 ring-blue-500/40'
            : 'cursor-grab hover:shadow-md transition-shadow'
          : ''
      } ${className}`}
      style={{
        border: `${isCompactScale ? 1.5 : 2}px solid ${partyStyle.borderHex}`,
        backgroundColor: partyStyle.bodyHex,
        minWidth: `${Math.round(168 * scale)}px`,
        maxWidth: `${Math.round(256 * scale)}px`,
      }}
    >
      <div
        data-testid={`${testId}-header`}
        className={`${isCompactScale ? 'px-2 py-0.5' : 'px-3 py-1'} text-center font-bold uppercase text-white tracking-[0.12em] leading-tight`}
        style={{
          backgroundColor: partyStyle.headerHex,
          fontSize: `${Math.max(7, Math.round(10 * scale))}px`,
        }}
      >
        {partyStyle.headerText}
      </div>

      <div className={`${isCompactScale ? 'px-2 py-1' : 'px-3.5 py-2'} text-center space-y-0.5`}>
        <div
          data-testid={`${testId}-title`}
          className="font-bold text-[#0F172A] leading-tight tracking-tight break-words"
          style={{
            fontSize: `${Math.max(10, Math.round(18 * scale))}px`,
          }}
        >
          {displayExhibitId}
        </div>

        {displayDocket && (
          <div
            data-testid={`${testId}-docket`}
            className="font-mono text-[#475569] tabular-nums leading-snug truncate"
            style={{
              fontSize: `${Math.max(7, Math.round(11 * scale))}px`,
            }}
          >
            {displayDocket}
          </div>
        )}
      </div>
    </div>
  );
};
