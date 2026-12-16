function unfold_current_page(base_name, hd_context) {
	var this_panel = Array.from(document.querySelectorAll('#site-navigation .collapse[data-nav-ref]'))
		.find(function(panel) {
			return panel.dataset.navRef === base_name;
		});
	var this_panel_body = Array.from(document.querySelectorAll('#site-navigation .sidenav-ref[data-nav-ref]'))
		.find(function(link) {
			return link.dataset.navRef === base_name;
		});

	if (this_panel_body) {
		this_panel_body.href = hd_context.hd_basename + "#";
	}

	if (!this_panel) {
		return null;
	}

	var panels_to_unfold = [];
	for (var parent = this_panel.parentElement.closest('#site-navigation .collapse'); parent;
		 parent = parent.parentElement.closest('#site-navigation .collapse')) {
		panels_to_unfold.push(parent);
	}
	panels_to_unfold.concat(this_panel).forEach(function(panel) {
		var panel_body = panel.closest(".sidenav-panel-body");
		if (panel_body) {
			panel_body.classList.add('sidenav-panel-current');
		}
	});

	panels_to_unfold.reverse().concat(this_panel).forEach(function(panel) {
		bootstrap.Collapse.getOrCreateInstance(panel, {toggle: false}).show();
	});

	return this_panel;
}

/* TODO reenable scrolling to current page */
function scroll_to_current_page(hd_context) {
	var this_panel = unfold_current_page(hd_context.extension + "-" + hd_context.project_name + "-" + hd_context.hd_basename, hd_context);

	if (this_panel) {
		window.scrollTo({
			top: this_panel.getBoundingClientRect().top + window.scrollY - hd_context.navbar_height,
		});
	}
}

window.addEventListener('message', event => {
    if (event.data["hotdoc/sitenav-action"] == "unfold") {
      scroll_to_current_page(event.data);
    } else if (event.data["hotdoc/sitenav-action"] == "update-style") {
      setPreferredStyleSheet();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    let msg = {"hotdoc/sitenav-status": "ready"};
    window.parent.postMessage(msg, "*");
});
