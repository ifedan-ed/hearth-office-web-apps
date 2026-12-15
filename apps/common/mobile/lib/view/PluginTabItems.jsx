// SPDX-FileCopyrightText: 2026 Hearth contributors
// SPDX-License-Identifier: AGPL-3.0-only

/*
 * pluginTabItems are the settings menu's entries for the add-ins' toolbar
 * tabs (pluginPanels.js), one per tab or per button an add-in puts on an
 * editor's own tab. The document, spreadsheet and presentation editors
 * list them alike (the AI Tools, Spelling and grammar, Thesaurus and
 * Speech input work in all three; Citations in the document editor),
 * so the entries are made here once. A list of items, not a component:
 * Framework7's List takes its ListItems as direct children.
 */

import React from 'react';
import { ListItem } from 'framework7-react';
import SvgIcon from '@common/lib/component/SvgIcon';
import { pluginTabs, openPluginTab } from '../controller/pluginPanels';

// pluginTabItems: closeModal closes the settings menu before a tab's
// sheet opens (or its one button is pressed); iconId is the editor's
// settings icon, the one its own entries beside these use.
export function pluginTabItems({ closeModal, cancelText, iconId }) {
    return pluginTabs().map(tab =>
        <ListItem key={'plugin-tab-' + tab.guid + tab.id} title={tab.text} link='#' className='no-indicator' onClick={() => {
            closeModal();
            openPluginTab(tab, cancelText || 'Cancel');
        }}>
            <SvgIcon slot="media" symbolId={iconId} className={'icon icon-svg'} />
        </ListItem>
    );
}
