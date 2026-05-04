console.log('sidepanel: Side panel script loaded');

let allData = [];
let listData = [];
const tabUrl = '';
let tabDomain = '';

function createElement (tag, className, text, html) {
    const el = document.createElement(tag);
    el.className = className;

    if (text) { el.textContent = text }
    else if (html) { el.innerHTML = html }

    return el
}

function getScriptType (type) {
    switch (type.toUpperCase()) {
        case 'ACTION': { return 'Workflow Action' }
        case 'CLIENT': { return 'Client' }
        case 'MAPREDUCE': { return 'Map/Reduce' }
        case 'MASSUPDATE': { return 'Mass Update' }
        case 'PORTLET': { return 'Portlet' }
        case 'RESTLET': { return 'RESTlet' }
        case 'SCHEDULED': { return 'Scheduled' }
        case 'SCRIPTLET': { return 'Suitelet' }
        case 'USEREVENT': { return 'User Event' }
        default: return type;
    }
}

function showResultsPanel (show = true) {
    document.getElementById('empty-panel').style.display = show ? 'none' : 'flex';
    document.getElementById('results-panel').style.display = show ? 'block' : 'none';
}

function buildPreferenceItem (data) {
    const item = document.createElement('div');
    item.className = 'item';

    item.appendChild(createElement('div', 'item-name', data.label));
    item.appendChild(createElement('div', 'item-id', data.internalid));

    const script = document.createElement('div');
    script.className = 'script';
    script.innerHTML = "<img src='assets/scroll.svg' height='16' width='16' alt='Script'>";

    const scriptDiv = document.createElement('div');
    const scriptLink = document.createElement('a');
    scriptLink.className = 'script-name';
    scriptLink.textContent = data.name;
    scriptLink.href = `https://${tabDomain}/app/common/scripting/script.nl?id=${data.id}&whence=`;
    scriptLink.target = '_blank';
    scriptDiv.appendChild(scriptLink);

    const scriptDetails = document.createElement('div');
    const scriptType = document.createElement('span');
    scriptType.className = 'script-type';
    scriptDetails.appendChild(createElement('span', 'script-type', getScriptType(data.scripttype)));
    scriptDetails.appendChild(createElement('span', 'script-id', data.appscript));

    scriptDiv.appendChild(scriptDetails);
    script.appendChild(scriptDiv);
    item.appendChild(script);

    return item;
}

function filterItems (filter) {
    listData = [ ...allData ].filter(pref =>
        pref.label.toLowerCase().includes(filter) ||
        pref.internalid.toLowerCase().includes(filter)
    );

    const container = document.getElementById('prefs');
    container.innerHTML = '';
    listData.forEach(pref => container.appendChild(buildPreferenceItem(pref)));
}

function buildPreferencesList ({ data, type, filter }) {
    let { preferences, tab } = data;
    console.log('sidepanel buildPreferencesList: Building preferences list UI with data', preferences);
    allData = [ ...preferences ];
    listData = [ ...preferences ];

    const container = document.getElementById('prefs');
    container.innerHTML = '';
    listData.forEach(pref => container.appendChild(buildPreferenceItem(pref)));

    if (filter) {
        document.getElementById('pref-filter').value = filter;
        filterItems(filter);
    }

    showResultsPanel();
}

chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
    console.log(`sidepanel onMessage >> Received from "${sender.id} (message = ${message.type})"`, message.data);

    switch (message.type.toUpperCase()) {
        case 'GET_USER_PREFS':
        case 'GET_COMPANY_PREFS': { buildPreferencesList(message); break; }
        case 'LINK_DATA': { filterItems(message.data.url); break; }
        case 'EMPTY': { showResultsPanel(false); break; }
        default: {
            console.warn('sidepanel onMessage: Unknown message type', message.type);
        }
    }
});

chrome.tabs.onUpdated.addListener(function (id, info, tab) {
    console.log(`sidepanel onUpdated >> START ${id}`, info);

    if (info.status === 'complete') { showResultsPanel(false) }
});

document.getElementById('pref-filter').addEventListener('keyup', function (event) {
    const char = event.key;

    if (!/^[a-zA-Z0-9]$/i.test(char) && char !== 'Backspace' && char !== 'Delete') { return }

    filterItems(event.target.value.toLowerCase());
});

console.log('sidepanel: END of script');
