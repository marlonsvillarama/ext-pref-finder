chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
    .catch(ex => console.error('Error setting panel behavior:', ex));

const setupContextMenu = () => {
    chrome.contextMenus.create({
        id: 'pref-finder',
        title: 'Find the preference source',
        contexts: [ 'link' ]
    });
};

chrome.runtime.onInstalled.addListener(() => {
    console.log('background: Extension installed');
    setupContextMenu();
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    console.log(' background: Context menu tem clicked:', info, tab);

    chrome.sidePanel.open({ windowId: tab.windowId });
    chrome.tabs.sendMessage(tab.id, { type: 'LINK_DATA', data: { url: info.linkUrl } });
});
