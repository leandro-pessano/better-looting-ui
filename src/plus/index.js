// SPDX-License-Identifier: GPL-3.0-only
'use strict';
exports.pages = ['Pages/ASLSWorldController', 'Pages/ASLSWorldKeyboard'];
exports.states = ['StateMachines/Keyboard'];
exports.layouts = { search: 'plus/searchLayout', state: 'plus/controllerLayout' };

// The world label uses only the source selectors and rows, without a heading.
const views = {
  held: ['card', 'ASLSHeld', 5],
  search: ['card', 'ASLSSearch', 7],
  row: ['rows', 'ASLSWorldRow', 4],
  inventory: ['inventory', 'ASLSWorldRow', 4]
};
exports.card = (view, render) => {
  const [component, prefix, limit] = views[view];
  const source = prefix + (component === 'card' ? 'ContainerHeading' : 'Source');
  return render('plus/' + component, { prefix, source, limit, height: limit * 54 });
};

exports.colors = require('./colors.json');
