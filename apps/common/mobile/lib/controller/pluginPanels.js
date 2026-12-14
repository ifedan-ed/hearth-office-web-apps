// SPDX-FileCopyrightText: 2026 Hearth contributors
// SPDX-License-Identifier: AGPL-3.0-only

/*
 * pluginPanels gives the phone editors what an add-in with a toolbar tab
 * and a side panel needs, which only the desktop editors had: the tab's
 * buttons as a list in the editor's menu (the phone editors have no
 * tabbed toolbar), and the add-in's windows and panels as a sheet over
 * the document.
 *
 * Without it an add-in's tab (Hearth's Citations) was registered and
 * never shown on a phone, and a window it opened went nowhere: the
 * citations could not be reached from a phone at all.
 *
 * The tab's buttons come from the editor's onPluginToolbarMenu event,
 * the same one the desktop toolbar draws its tabs from; a press is sent
 * back with onPluginToolbarMenuItemClick, as a toolbar button's is. A
 * window (ShowWindow from the add-in) arrives as asc_onPluginWindowShow
 * and is drawn in a full-height popup holding the add-in's frame, with
 * the frame id the engine posts to; the popup's Close is the window's ✕
 * (button -1 to the add-in, which closes its own window).
 */

import { f7 } from 'framework7-react';

// tabs are the add-ins' toolbar tabs, by add-in: { guid: [{ id, text, items }] }.
const tabs = {};
const popups = {};

// builtIn are the desktop editors' own tab ids. An add-in that puts its
// buttons on one of them (Review, Home) adds to a tab the phone editors
// do not have; only the tabs the add-ins make themselves (Citations, AI
// Tools) are listed in the menu, so it never shows a second Review.
const builtIn = new Set(['file', 'home', 'ins', 'draw', 'layout', 'links', 'forms', 'review', 'view', 'plugins', 'protect', 'collaboration']);

// onToolbarMenu keeps the tabs an add-in adds (an empty list removes
// them).
function onToolbarMenu(list) {
    (list || []).forEach(entry => {
        if (!entry || !entry.guid) return;
        const keep = (entry.tabs || []).map(tab => ({
            id: tab.id,
            text: tab.text,
            items: (tab.items || []).filter(item => item && item.id && item.text && item.type !== 'separator'),
        })).filter(tab => tab.items.length && !builtIn.has(tab.id));
        if (keep.length) tabs[entry.guid] = keep;
        else delete tabs[entry.guid];
    });
}

// pluginTabs is every add-in tab with buttons, for the editor's menu:
// [{ guid, id, text, items: [{ id, text }] }].
export function pluginTabs() {
    const out = [];
    Object.keys(tabs).forEach(guid => tabs[guid].forEach(tab => out.push({ guid, ...tab })));
    return out;
}

// openPluginTab shows a tab's buttons as an action sheet; a press is the
// toolbar button's press.
export function openPluginTab(tab, cancelText) {
    const api = Common.EditorApi.get();
    f7.actions.create({
        buttons: [
            tab.items.map(item => ({
                text: item.text,
                onClick: () => api.onPluginToolbarMenuItemClick(tab.guid, item.id),
            })),
            [{ text: cancelText, bold: true }],
        ],
    }).open();
}

// showWindow draws an add-in's window or panel as a popup over the
// document, the add-in's frame filling it.
function showWindow(frameId, variation) {
    if (!variation || !variation.isVisual || popups[frameId]) return;
    const api = Common.EditorApi.get();
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = variation.description || '';
    const popup = f7.popup.create({
        content:
            '<div class="popup plugin-window-popup">' +
                '<div class="view"><div class="page">' +
                    '<div class="navbar"><div class="navbar-bg"></div><div class="navbar-inner">' +
                        '<div class="left"></div>' + title.outerHTML +
                        '<div class="right"><a href="#" class="link plugin-window-close" role="button" aria-label="Close">Close</a></div>' +
                    '</div></div>' +
                    '<div class="page-content plugin-window-content" style="padding-bottom:0;overflow:hidden"></div>' +
                '</div></div>' +
            '</div>',
        swipeToClose: false,
    });
    popups[frameId] = popup;
    const close = popup.$el.find('.plugin-window-close');
    close.on('click', e => {
        e.preventDefault();
        // The add-in closes its own window (its button -1 handler), which
        // comes back here as asc_onPluginWindowClose.
        api.asc_pluginButtonClick(-1, variation.guid, frameId);
    });
    popup.on('closed', () => {
        if (popups[frameId] === popup) {
            delete popups[frameId];
            api.asc_pluginButtonClick(-1, variation.guid, frameId);
        }
        // The popup and its frame leave the page: the engine finds an
        // add-in's frame by its id, and a window opened again reuses it.
        // (destroy keeps the element in the page and forgets $el.)
        const el = popup.$el;
        popup.destroy();
        el.remove();
    });
    const frame = document.createElement('iframe');
    frame.id = frameId;
    frame.name = 'pluginFrameEditor';
    frame.width = '100%';
    frame.height = '100%';
    frame.frameBorder = 0;
    frame.style.display = 'block';
    frame.setAttribute('title', variation.description || '');
    frame.allow = 'camera; microphone; display-capture';
    frame.src = variation.url;
    popup.$el.find('.plugin-window-content').append(frame);
    popup.open();
}

// closeWindow takes the popup away when the add-in closes its window.
function closeWindow(frameId) {
    const popup = popups[frameId];
    if (!popup) return;
    delete popups[frameId];
    popup.close();
}

// registerPluginPanels listens for the add-ins' tabs and windows; it
// returns what stops listening.
export function registerPluginPanels(api) {
    api.asc_registerCallback('onPluginToolbarMenu', onToolbarMenu);
    api.asc_registerCallback('asc_onPluginWindowShow', showWindow);
    api.asc_registerCallback('asc_onPluginWindowClose', closeWindow);
    return () => {
        api.asc_unregisterCallback('onPluginToolbarMenu', onToolbarMenu);
        api.asc_unregisterCallback('asc_onPluginWindowShow', showWindow);
        api.asc_unregisterCallback('asc_onPluginWindowClose', closeWindow);
    };
}
