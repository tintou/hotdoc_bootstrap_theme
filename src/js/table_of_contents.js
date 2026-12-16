(function (global) {
  'use strict';

  function getHeadingLevel(heading) {
    return Number(heading.tagName.substring(1));
  }

  function getHeadings(scope) {
    return Array.from(scope.querySelectorAll('h1, h2, h3, h4, h5, h6'))
      .filter(heading => !heading.hasAttribute('data-toc-skip'));
  }

  function getTopLevel(headings) {
    for (var level = 1; level <= 6; level++) {
      if (headings.filter(heading => getHeadingLevel(heading) === level).length > 1) {
        return level;
      }
    }

    return 1;
  }

  function ensureHeadingId(heading) {
    if (heading.id) {
      return heading.id;
    }

    var base = heading.textContent.trim().toLowerCase().replace(/[^A-Za-z0-9]+/g, '-') ||
      heading.tagName.toLowerCase();
    var id = base;
    var suffix = 0;

    while (document.getElementById(id)) {
      suffix++;
      id = base + '-' + suffix;
    }

    heading.id = id;
    return id;
  }

  function createNavList() {
    var list = document.createElement('ul');
    list.className = 'nav';
    return list;
  }

  function createNavItem(heading) {
    var item = document.createElement('li');
    var link = document.createElement('a');
    link.className = 'nav-link';
    link.href = '#' + ensureHeadingId(heading);
    link.textContent = heading.getAttribute('data-toc-text') || heading.textContent;
    item.appendChild(link);
    return item;
  }

  function initialize(options) {
    var nav = options.nav;
    var scope = options.scope || document.body;
    var depth = options.depth || 2;
    var headings = getHeadings(scope);
    var topLevel = getTopLevel(headings);
    var root = createNavList();
    var lists = [root];
    var lastItems = [];

    nav.replaceChildren(root);

    headings
      .filter(heading => {
        var level = getHeadingLevel(heading);
        return level >= topLevel && level < topLevel + depth;
      })
      .forEach(heading => {
        var relativeLevel = getHeadingLevel(heading) - topLevel;

        lists.length = Math.min(lists.length, relativeLevel + 1);
        lastItems.length = relativeLevel + 1;

        while (lists.length <= relativeLevel) {
          var parentLevel = lists.length - 1;
          var parentItem = lastItems[parentLevel];

          if (!parentItem) {
            parentItem = document.createElement('li');
            lists[parentLevel].appendChild(parentItem);
            lastItems[parentLevel] = parentItem;
          }

          var childList = createNavList();
          parentItem.appendChild(childList);
          lists.push(childList);
        }

        var item = createNavItem(heading);
        lists[relativeLevel].appendChild(item);
        lastItems[relativeLevel] = item;
      });
  }

  global.HotdocToc = { initialize: initialize };
})(window);
