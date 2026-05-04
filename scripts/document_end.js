window.addEventListener('FromPage', (e) => {
    console.log(`document_end: Received FromPage event with data (mode = ${e.detail.mode})`, e.detail);
    if (e.detail.mode.toLowerCase() === 'empty') {
        chrome.runtime.sendMessage({ type: 'EMPTY' });
        return;
    }

    let prefFilter = window.location.pathname.indexOf('userprefs.nl') >= 0 ? 'USER' : 'COMPANY';
    const nodes = document.querySelectorAll('#custom_form [data-nsps-type="field"]');
    const elements = Array.from(nodes).map(el => {
        return {
            id: el.dataset.fieldName,
            label: el.dataset.nspsLabel,
            type: el.dataset.fieldType
        };
    });

    const elementIds = elements.map(el => el.id);
    let filteredPrefs = e.detail.preferences.filter(pref => pref.setting === prefFilter && elementIds.indexOf(pref.internalid) >= 0);
    nodes.forEach(node => {
        const fieldName = node.dataset.fieldName;
        const matchingPref = filteredPrefs.find(pref => pref.internalid === fieldName);
        if (!matchingPref) { return; }

        node.appendChild(document.createElement('br'));

        let sourceDiv = document.createElement('div');
        sourceDiv.style.display = 'flex';
        sourceDiv.style.alignItems = 'center';
        sourceDiv.style.gap = '4px';
        sourceDiv.style.fontSize = 'smaller';
        sourceDiv.style.fontWeight = '600';
        sourceDiv.style.marginTop = '4px';
        sourceDiv.style.marginLeft = '8px';
        sourceDiv.appendChild(document.createTextNode('Script: '));

        node.appendChild(sourceDiv);

        let sourceLink = document.createElement('a');
        sourceLink.href = `/app/common/scripting/script.nl?id=${matchingPref.id}`;
        sourceLink.target = '_blank';
        sourceLink.textContent = matchingPref.name;
        sourceLink.style.fontStyle = 'italic';
        sourceLink.style.fontWeight = '400';
        sourceDiv.appendChild(sourceLink);

        node.appendChild(sourceDiv);
    });
    // chrome.runtime.sendMessage({ type: `GET_${prefFilter}_PREFS`, data: { tab: e.detail.tab, preferences: filteredPrefs } });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('document_end: Message sender:', sender);
});
