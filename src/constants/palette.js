const colorTokens = {
    brandYellow: '--color-brand-yellow',
    ink: '--color-ink',
    page: '--color-page',
    panel: '--color-panel',
    chainShadow: '--color-chain-shadow',
    chainMetal: '--color-chain-metal',
    paper: '--color-paper',
};

let palette;

export function getPalette() {
    if (!palette) {
        const styles = getComputedStyle(document.documentElement);
        palette = Object.fromEntries(
            Object.entries(colorTokens).map(([name, token]) => [
                name,
                styles.getPropertyValue(token).trim(),
            ]),
        );
    }

    return palette;
}

export function colorWithAlpha(color, alpha) {
    const { brandYellow, paper } = getPalette();
    const hex = color === 'brandYellow' ? brandYellow : paper;
    const channels = hex
        .match(/[a-f\d]{2}/gi)
        .map((channel) => Number.parseInt(channel, 16));
    return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
}
