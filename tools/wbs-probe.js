// Workbench Studio DOM probe — a DevTools console snippet, not a Node script.
// Claude puts it on the clipboard (`pbcopy < tools/wbs-probe.js`); paste it into
// Help > Toggle Developer Tools > Console and press Enter. It ends by copying the
// JSON report to the clipboard so it can be pasted back into the chat.
(() => {
    const desc = el => {
        if (!el) return null;
        const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).join('.') : '';
        return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''}`;
    };
    const rect = el => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.x, r.y, r.width, r.height].map(Math.round);
    };
    const paint = (el, pseudo) => {
        if (!el) return null;
        const cs = getComputedStyle(el, pseudo);
        return {
            content: pseudo ? cs.content : undefined,
            position: cs.position,
            zIndex: cs.zIndex,
            opacity: cs.opacity,
            mixBlendMode: cs.mixBlendMode,
            pointerEvents: cs.pointerEvents,
            backgroundSize: cs.backgroundSize,
            backgroundPosition: cs.backgroundPosition,
            backgroundImage: cs.backgroundImage.slice(0, 160)
        };
    };
    const bg = el => (el ? getComputedStyle(el).backgroundColor : null);

    const parts = {};
    for (const name of ['sidebar', 'panel', 'auxiliarybar']) {
        const part = document.querySelector(`.split-view-view > .part.${name}`);
        if (!part) {
            parts[name] = { found: false, anyPartCount: document.querySelectorAll(`.part.${name}`).length };
            continue;
        }
        const layers = part.querySelectorAll(':scope > .wbs-bg-layer');
        const layer = layers[0] || null;
        const pcs = getComputedStyle(part);
        parts[name] = {
            found: true,
            classes: desc(part),
            children: [...part.children].map(desc),
            layerCount: layers.length,
            layerIsLastChild: !!layer && part.lastElementChild === layer,
            partRect: rect(part),
            layerRect: rect(layer),
            layer: paint(layer),
            host: {
                position: pcs.position,
                overflow: pcs.overflow,
                isolation: pcs.isolation,
                zIndex: pcs.zIndex,
                background: pcs.backgroundColor
            },
            // Surfaces that can cover a useFront:false (z-index -1) image.
            contentBackground: bg(part.querySelector(':scope > .content')),
            paneCardBackground: bg(part.querySelector('.monaco-pane-view .pane')),
            paneHeaderBackground: bg(part.querySelector('.monaco-pane-view .pane > .pane-header'))
        };
    }

    // Which patch generation is running in this renderer: the injected <style>
    // scaffolds target the part layer (current) or the part ::after (pre-STUD6).
    const inlineCss = [...document.querySelectorAll('style')].map(s => s.textContent || '');
    const countIn = re => inlineCss.filter(t => re.test(t)).length;
    const patchStyles = {
        inlineStyleCount: inlineCss.length,
        layerScaffolds: countIn(/\.part\.(sidebar|panel|auxiliarybar)>\.wbs-bg-layer/),
        afterScaffolds: countIn(/\.part\.(sidebar|panel|auxiliarybar)::after/)
    };

    const html = document.documentElement;
    const report = {
        userAgent: navigator.userAgent,
        workbenchClasses: desc(document.querySelector('.monaco-workbench')),
        htmlWbsAttrs: Object.fromEntries(
            [...html.attributes].filter(a => a.name.startsWith('data-wbs')).map(a => [a.name, a.value])
        ),
        studioSheets: [...document.styleSheets]
            .map(s => s.href || (s.ownerNode && s.ownerNode.id) || '(inline)')
            .filter(h => /runtime-state|background|wbs|studio/i.test(h)),
        patchStyles,
        fullscreenBodyAfter: paint(document.body, '::after'),
        parts
    };

    const json = JSON.stringify(report, null, 2);
    console.log(json);
    copy(json);
    console.log('Workbench Studio probe: report copied to clipboard');
})();
