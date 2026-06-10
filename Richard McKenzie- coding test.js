function ParseAcceptLanguage(header, languages) {
    if (!header || header.trim() === '') {
        return [];
    }
    
    const entries = parseHeader(header);
    
    const supportedSet = new Set(languages);
    
    const added = new Set();
    const result = [];
    
    for (const entry of entries) {
        if (entry.q === 0) {
            continue;
        }
        
        if (entry.lang === '*') {
            for (const supportedLang of languages) {
                if (!added.has(supportedLang)) {
                    result.push(supportedLang);
                    added.add(supportedLang);
                }
            }
            continue;
        }
        
        if (supportedSet.has(entry.lang) && !added.has(entry.lang)) {
            result.push(entry.lang);
            added.add(entry.lang);
        }
        
        if (!entry.lang.includes('-')) {
            for (const supportedLang of languages) {
                if (
                    supportedLang.startsWith(entry.lang + '-') && 
                    !added.has(supportedLang)) {
                    result.push(supportedLang);
                    added.add(supportedLang);
                }
            }
        }
    }
    console.log(result);
    return result;
}

// Examples #1
ParseAcceptLanguage("fr-FR;q=1, fr-CA;q=0, fr;q=0.5", ["fr-FR", "fr-CA", "fr-BG"])
// returns: ["fr-FR", "fr-BG", "fr-CA"]

// Examples #2
ParseAcceptLanguage("fr-FR;q=1, fr-CA;q=0, *;q=0.5", ["fr-FR", "fr-CA", "fr-BG", "en-US"])
// returns: ["fr-FR", "fr-BG", "en-US", "fr-CA"]

// Examples #3
ParseAcceptLanguage("fr-FR;q=1, fr-CA;q=0.8, *;q=0.5", ["fr-FR", "fr-CA", "fr-BG", "en-US"])
// returns: ["fr-FR", "fr-CA", "fr-BG", "en-US"]

function parseHeader(header) {
    const parts = header.split(',');
    const entries = [];

    for (const part of parts) {
        const trimmedPart = part.trim();
        let lang = trimmedPart;
        let q = 1.0;
        let isWildcard = false;
        if(trimmedPart.includes(';q=')) {
            const [langPart, qPart] = trimmedPart.split(';q=');
            lang = langPart.trim();
            const parsedQ = parseFloat(qPart.trim());
            if (!isNaN(parsedQ)) {
                q = parsedQ;
            }
        }

        if (lang === '*') {
            isWildcard = true;
        }

        entries.push({ lang, q, isWildcard});
    }

    entries.sort((a, b) => {
        if (a.q !== b.q) {
            return b.q - a.q;
        }
        return 0;
    });

    return entries;
}