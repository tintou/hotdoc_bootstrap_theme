function createTagsDropdown(tags_hashtable) {
	var menu = document.getElementById('menu');
	for (var key in tags_hashtable) {
		var values = tags_hashtable[key];
		var title = key;

		if (title == 'since') {
			title = 'API Version';
		}

		if (title == 'deprecated') {
			var deprecatedItem = document.createElement('li');
			deprecatedItem.className = 'nav-item';
			var deprecatedButton = document.createElement('button');
			deprecatedButton.type = 'button';
			deprecatedButton.id = 'show-deprecated';
			deprecatedButton.className = 'btn btn-secondary';
			deprecatedButton.setAttribute('data-bs-toggle', 'button');
			deprecatedButton.setAttribute('aria-pressed', 'false');
			deprecatedButton.autocomplete = 'off';
			deprecatedButton.textContent = 'Show deprecated symbols';
			deprecatedItem.appendChild(deprecatedButton);
			menu.appendChild(deprecatedItem);
		} else {
			var item = document.createElement('li');
			item.className = 'nav-item dropdown';
			var toggle = document.createElement('button');
			toggle.type = 'button';
			toggle.className = 'nav-link dropdown-toggle';
			toggle.setAttribute('data-bs-toggle', 'dropdown');
			toggle.setAttribute('aria-haspopup', 'true');
			toggle.setAttribute('aria-expanded', 'false');
			toggle.textContent = title.capitalizeFirstLetter() + ' ';
			item.appendChild(toggle);

			var dropdown = document.createElement('ul');
			dropdown.className = 'dropdown-menu';
			dropdown.id = key + '-menu';
			function addDropdownItem(label, isDivider) {
				var listItem = document.createElement('li');
				if (isDivider) {
					var divider = document.createElement('hr');
					divider.className = 'dropdown-divider';
					listItem.appendChild(divider);
				} else {
					var button = document.createElement('button');
					button.type = 'button';
					button.className = 'dropdown-item';
					button.dataset.tagKey = key;
					button.textContent = label;
					listItem.appendChild(button);
				}
				dropdown.appendChild(listItem);
			}
			addDropdownItem('Reset');
			addDropdownItem('', true);
			values.forEach(function(value) {
				addDropdownItem(value);
			});
			item.appendChild(dropdown);
			menu.appendChild(item);
		}
	}
}

function createTagsHashtable() {
	var tags_hashtable = {};

	document.querySelectorAll('div[data-hotdoc-tags]').forEach(function(element) {
		var taglist = element.getAttribute('data-hotdoc-tags');
		var tags = taglist.split(';');
		if (tags.length == 1) {
			return;
		}

		tags.map(function(item) {
			var key_value = item.split(':');
			if (key_value.length != 2) {
				return;
			}

			var key = key_value[0];
			var value = key_value[1];
			if (!tags_hashtable[key]) {
				tags_hashtable[key] = [];
			}
			if (!tags_hashtable[key].includes(value)) {
				tags_hashtable[key].push(value);
			}
		});
	});

	return tags_hashtable;
}

function parseTags(element) {
	var taglist = element.getAttribute('data-hotdoc-tags');
	var tags_table = {};

	if (taglist === null) {
		return null;
	}

	var tags = taglist.split(';');

	tags.map(function(item) {
		var key_value = item.split(':');
		if (key_value.length != 2) {
			return;
		}

		var key = key_value[0];
		var value = key_value[1];
		tags_table[key] = value;
	});

	return tags_table;
}

function compareDefault(all_values, filter_value, item_value) {
	return (filter_value == item_value);
}

function doCompareVersions(all_values, filter_value, item_value) {
	if (item_value === undefined) {
		return true;
	}

	return (compareVersions(filter_value, item_value) >= 0);
}

function doCompareStability(all_values, filter_value, item_value) {
	if (item_value === undefined) {
		/* We consider API as stable by default */
		if (filter_value == 'unstable') {
			return false;
		} else {
			return true;
		}
	}

	return (filter_value == item_value);
}

function doCompareDeprecated(all_values, filter_value, item_value) {
	var since = all_values['since'];

	/* Item isn't marked as deprecated */
	if (item_value === undefined) {
		return true;
	}

	/* Item is marked as deprecated, but we show deprecated */
	if (filter_value == true) {
		return true;
	}

	/* Item is marked as deprecated and we show the latest version */
	if (since === undefined) {
		return false;
	}

	/* returns false if item was deprecated at the version we filter on */
	return (compareVersions (since, item_value) < 0);
}

function main_larger_than_viewport () {
  return document.getElementById('main').scrollHeight > window.innerHeight;
}

function setupFilters() {
	var mainEl = document.getElementById('main');

	var currentFilters = {};
	var customCompareFunctions = {'since': doCompareVersions,
		'stability': doCompareStability,
		'deprecated': doCompareDeprecated};

	var tags_hashtable = createTagsHashtable();
	createTagsDropdown(tags_hashtable);
	for (var key in tags_hashtable) {
		currentFilters[key] = undefined;
		if (key == 'deprecated') {
			var deprecatedButton = document.getElementById('show-deprecated');
			deprecatedButton.addEventListener('click', function() {
				currentFilters["deprecated"] = !deprecatedButton.classList.contains('active');
        commit();
			});
		} else {
			document.querySelectorAll('#' + CSS.escape(key) + '-menu .dropdown-item').forEach(function(button) {
				button.addEventListener('click', function() {
					var filterKey = button.dataset.tagKey;
					if (button.textContent == "Reset")
						currentFilters[filterKey] = undefined;
					else
						currentFilters[filterKey] = button.textContent;

        commit();
				});
			});
		}
	}

	function shouldBeVisible(item) {
		if (item.classList.contains("hide-if-js"))
      return false;

		var item_tags = parseTags(item);

		if (item.classList.contains("base_symbol_container"))
		  if (item.querySelector(".gi-symbol") &&
		      !item.querySelector(".gi-symbol-" + CSS.escape(utils.hd_context.gi_language)))
        return false;

		if (!item_tags) {
			return true;
		}

		var res = true;

		for (var key in currentFilters) {
			var compareFunction = customCompareFunctions[key];
			if (compareFunction === undefined) {
				compareFunction = compareDefault;
			}

			var value = currentFilters[key];
			if (value === undefined) {
				continue;
			}

			if (!compareFunction (currentFilters, value, item_tags[key])) {
				res = false;
				break;
			}
		}

		return res;
	}

	function checkItemVisibility(item) {
		if (item.classList.contains('symbol_section')) {
			var next = [];
			for (var sibling = item.nextElementSibling;
				 sibling && !sibling.classList.contains('symbol_section');
				 sibling = sibling.nextElementSibling) {
				next.push(sibling);
			}

			return next.length === 0 || next.some(shouldBeVisible);
		}

		return shouldBeVisible(item);
	}

  function commit() {
    Array.from(mainEl.children).forEach(function(item) {
      item.style.display = checkItemVisibility(item) ? "" : "none";
    });

		document.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach(function(heading) {
			heading.removeAttribute("data-toc-skip");
			if (heading.getClientRects().length === 0) {
				heading.setAttribute("data-toc-skip", "true");
			}
		});
    var toc = document.querySelector("#toc");
    if (main_larger_than_viewport()) {
		  HotdocToc.initialize({
        nav: toc,
        scope: document.querySelector("#main"),
        depth: 3,
      });
    } else {
      toc.replaceChildren();
    }

    document.querySelectorAll("#toc a").forEach(function(anchor) {
      anchor.href = utils.hd_context.rel_path + anchor.getAttribute("href");
    });

    var scrollSpy = bootstrap.ScrollSpy.getInstance(document.body);
    if (scrollSpy) {
      scrollSpy.refresh();
    }
  }

  if (utils.hd_context.extension == 'gi-extension')
    document.querySelectorAll(".gi-symbol-" + CSS.escape(utils.hd_context.gi_language) + " *[data-hotdoc-id]").forEach(function(element) {
      element.id = element.getAttribute('data-hotdoc-id');
    });
  else
    document.querySelectorAll("*[data-hotdoc-id]").forEach(function(element) {
      element.id = element.getAttribute('data-hotdoc-id');
    });

  document.querySelectorAll(".base_symbol_container").forEach(function(element) {
    element.removeAttribute("id");
  });

  commit();

  bootstrap.ScrollSpy.getOrCreateInstance(document.body, {
    target: "#toc",
    rootMargin: "-70px 0px -25%",
  }).refresh();

	anchors.options = {
		visible: 'touch',
	}

	anchors.add("#main h1:not(data-toc-skip)[id],h2:not(data-toc-skip)[id],h3:not(data-toc-skip)[id],h4:not(data-toc-skip)[id],h5:not(data-toc-skip)[id]");

	document.querySelectorAll(".anchorjs-link").forEach(function(link) {
		var old_href = link.getAttribute("href");
		link.setAttribute("href", utils.hd_context.rel_path + old_href);
	});
}
