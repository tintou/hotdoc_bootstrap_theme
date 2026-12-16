function unfold_current_page(base_name, hd_context) {
	var this_panel = $('#site-navigation .collapse[data-nav-ref="' + base_name + '"]');
	var this_panel_body = $('#site-navigation .sidenav-ref[data-nav-ref="' + base_name + '"]');
	var panels_to_unfold = this_panel.parents("#site-navigation .collapse");
	panels_to_unfold.add(this_panel).each(function() {
		$(this).closest(".sidenav-panel-body").addClass('sidenav-panel-current');
	});

	$(this_panel_body).attr("href", hd_context.hd_basename + "#");

	panels_to_unfold.get().reverse().concat(this_panel.get()).forEach(function(panel) {
		bootstrap.Collapse.getOrCreateInstance(panel, {toggle: false}).show();
	});

	return this_panel;
}

/* TODO reenable scrolling to current page */
function scroll_to_current_page(hd_context) {
	var this_panel = unfold_current_page(hd_context.extension + "-" + hd_context.project_name + "-" + hd_context.hd_basename, hd_context);

	if ($(this_panel).length) {
        $('html').get(0).scrollTo({top: this_panel.offset().top - hd_context.navbar_height});
	}
}

window.addEventListener('message', event => {
    if (event.data["hotdoc/sitenav-action"] == "unfold") {
      scroll_to_current_page(event.data);
    } else if (event.data["hotdoc/sitenav-action"] == "update-style") {
      setPreferredStyleSheet();
    }
});

$(document).ready(function() {
    let msg = {"hotdoc/sitenav-status": "ready"};
    window.parent.postMessage(msg, "*");
});
