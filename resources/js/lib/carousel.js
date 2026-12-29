import { useCallback, useEffect, useState } from 'react';
import { prefersReducedMotion } from './hooks';

const GAP = 20;

/**
 * Horizontal track of cards: which cards are in view, whether it can move further, and a function to move it.
 * `step` is the number of cards to move; without it the track moves one screenful.
 */
export function useCarousel(trackRef, cardSelector, contentKey, step) {
    const [position, setPosition] = useState({ first: 1, last: 1, canGoBack: false, canGoOn: false });
    const [scrollable, setScrollable] = useState(false);

    const measure = useCallback(() => {
        const track = trackRef.current;
        const cards = track?.querySelectorAll(cardSelector) || [];
        if (!cards.length) return;
        const width = cards[0].offsetWidth + GAP;
        const perView = Math.max(1, Math.round(track.clientWidth / width));
        const first = Math.round(track.scrollLeft / width);
        setPosition({
            first: first + 1,
            last: Math.min(cards.length, first + perView),
            canGoBack: track.scrollLeft >= 4,
            canGoOn: track.scrollLeft + track.clientWidth < track.scrollWidth - 4,
        });
        setScrollable(track.scrollWidth > track.clientWidth + 4);
    }, [trackRef, cardSelector]);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return undefined;
        measure();
        track.addEventListener('scroll', measure, { passive: true });
        const observer = new ResizeObserver(measure);
        observer.observe(track);
        return () => {
            track.removeEventListener('scroll', measure);
            observer.disconnect();
        };
    }, [trackRef, measure, contentKey]);

    const page = (direction) => {
        const track = trackRef.current;
        const card = track.querySelector(cardSelector);
        const distance = step && card ? step * (card.offsetWidth + GAP) : track.clientWidth;
        track.scrollBy({ left: direction * distance, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    };

    return { position, page, scrollable };
}
